/**
 * The fan's journey through a page: one live fan on a fixed layer that travels from scene to scene as the page
 * scrolls, the way it does on the home page.
 *
 * A scene marks where the fan belongs with `data-fan` on an element (usually the picture the fan replaces):
 *   data-fan="pitch:26 yaw:32 spin:.2 light:.4"   the fan's attitude and light there (any FanState field; s = scale)
 *   data-fan-slot="right:.42"                      use only the right (or left) share of the element as its slot
 *   data-fan-pose="x:0 y:-.1 s:1.62"               a fixed placement instead of fitting the slot (the hero)
 *   data-fan-finish="walnut"                       the finish it wears in that scene (crossfades on arrival)
 *   data-fan-m="off" | "…"                         on phones: leave the scene out, or override the attitude
 *
 * While a scene is in the middle of the screen the fan sits in its slot and scrolls with it like a picture.
 * Between two scenes close together it glides from one slot to the next; when they are far apart it rises
 * off the top of the screen and comes back up from below for the next one. Under reduced motion, or with no
 * WebGL, the page keeps its pictures and nothing moves.
 */
import { gsap } from 'gsap';
import type { FanApi, FanState, FinishId } from '../fan/types';

type Pose = { x: number; y: number; scale: number; pitch: number; yaw: number; roll: number; spin: number; explode: number;
  light: number; upper: number; day: number; r: number; g: number; b: number };
const BASE: Pose = { x: 0, y: 0, scale: 1, pitch: 18, yaw: -10, roll: 0, spin: 0.25, explode: 0, light: 0.3, upper: 0, day: 1, r: 1, g: 0.78, b: 0.52 };
const NUM = Object.keys(BASE) as (keyof Pose)[];
const ALIAS: Record<string, keyof Pose> = { s: 'scale', p: 'pitch' };
const LIGHT: Record<string, [number, number, number]> = { warm: [1, 0.78, 0.52], moon: [0.8, 0.87, 1], ice: [0.92, 0.96, 1] };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const isPhone = () => matchMedia('(max-width: 760px)').matches;

function parse(s: string | undefined | null): Partial<Pose> & { lc?: string } {
  const o: Record<string, number | string> = {};
  for (const part of (s ?? '').trim().split(/\s+/)) {
    const [k, v] = part.split(':');
    if (!k || v === undefined) continue;
    if (k === 'lc') { o.lc = v; continue; }
    const key = ALIAS[k] ?? k;
    if (key in BASE) o[key] = Number(v);
  }
  if (typeof o.lc === 'string' && LIGHT[o.lc]) { const [r, g, b] = LIGHT[o.lc]; o.r = r; o.g = g; o.b = b; }
  return o as Partial<Pose>;
}

interface Scene {
  el: HTMLElement;
  attitude: Partial<Pose>;
  fixed: Partial<Pose> | null;
  slot: { side: 'right' | 'left'; share: number } | null;
  finish: FinishId | null;
  /** document scroll positions: the fan settles at yIn and leaves its slot after yOut */
  yIn: number;
  yOut: number;
}

export interface Journey {
  /** Offset added to the fan's place and turn (the product stage slides it out and in on a finish change). */
  readonly offset: { x: number; yaw: number };
  /** The page's own finish, worn wherever a scene does not name one. */
  setFinish(id: FinishId, instant?: boolean): void;
  /** Resolves with the fan, or null when the page keeps its pictures. */
  readonly ready: Promise<FanApi | null>;
}

export function initJourney(opts: { finish: FinishId; reduce: boolean }): Journey | null {
  const els = [...document.querySelectorAll<HTMLElement>('[data-fan]')];
  if (!els.length) return null;
  const offset = { x: 0, yaw: 0 };
  let pageFinish = opts.finish, worn: FinishId = opts.finish;
  let fan: FanApi | null = null;
  let resolve!: (f: FanApi | null) => void;
  const ready = new Promise<FanApi | null>((r) => (resolve = r));
  const api: Journey = {
    offset, ready,
    setFinish(id, instant = false) {
      pageFinish = id;
      const sc = scenes[current];
      if (!sc || !sc.el.dataset.fanFinish) { worn = id; fan?.setFinish(id, instant); }
    },
  };

  let webgl = false;
  try { const c = document.createElement('canvas'); webgl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { webgl = false; }
  if (opts.reduce || !webgl) { resolve(null); return api; }

  const canvas = document.createElement('canvas');
  canvas.className = 'jfan';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  let scenes: Scene[] = [];
  let current = -1;
  function measure() {
    const ph = isPhone(), vh = innerHeight, sy = scrollY;
    scenes = els.filter((el) => !(ph && el.dataset.fanM === 'off') && el.offsetParent !== null).map((el) => {
      const attitude = { ...parse(el.dataset.fan), ...(ph ? parse(el.dataset.fanM) : {}) };
      const sl = (el.dataset.fanSlot ?? '').split(':');
      const r = el.getBoundingClientRect();
      const top = r.top + sy, h = r.height, cy = top + h / 2;
      let yIn = cy - 0.62 * vh, yOut = cy - 0.38 * vh;
      // a tall scene (a hero) keeps the fan for as long as most of it is on screen
      if (h > 0.6 * vh) { yIn = top - 0.2 * vh; yOut = Math.max(yIn + 1, top + h - 0.85 * vh); }
      return {
        el, attitude,
        fixed: el.dataset.fanPose ? { ...parse(el.dataset.fanPose), ...(ph ? parse(el.dataset.fanPoseM) : {}) } : null,
        slot: sl[0] === 'right' || sl[0] === 'left' ? { side: sl[0], share: Number(sl[1]) || 0.45 } : null,
        finish: (el.dataset.fanFinish as FinishId) || null,
        yIn: Math.max(0, yIn), yOut: Math.max(1, yOut),
      };
    });
  }

  /** Where the fan sits for a scene right now: its slot's place on screen, with the scene's attitude. */
  function live(s: Scene): Pose {
    const vw = innerWidth, vh = innerHeight, m = Math.min(vw, vh);
    const r = s.el.getBoundingClientRect();
    const ph = isPhone();
    const att = { ...parse(s.el.dataset.fan), ...(ph ? parse(s.el.dataset.fanM) : {}) };
    const p: Pose = { ...BASE, ...att };
    if (s.fixed) {
      Object.assign(p, s.fixed);
      p.y = (s.fixed.y ?? 0) + (2 * -r.top) / vh; // follows its scene up the screen
      return p;
    }
    let left = r.left, w = r.width;
    if (s.slot) { w = r.width * s.slot.share; left = s.slot.side === 'right' ? r.right - w : r.left; }
    const cx = left + w / 2, cy = r.top + r.height / 2;
    p.x = (2 * cx) / vw - 1;
    p.y = 1 - (2 * cy) / vh;
    // the sweep fills the slot's width, and never more than the slot's height allows at this angle
    const fit = Math.min(w * 0.94, r.height * 1.7);
    p.scale = (att.scale ?? 1) * fit / (0.7 * m);
    return p;
  }
  const away = (p: Pose, dir: 1 | -1): Pose => ({ ...p, y: p.y + 2.4 * dir, scale: p.scale * 0.8, yaw: p.yaw + 50 * dir, pitch: p.pitch + 10 });
  const mix = (a: Pose, b: Pose, t: number): Pose => {
    const o = {} as Pose;
    for (const k of NUM) o[k] = a[k] + (b[k] - a[k]) * t;
    return o;
  };

  /** On a phone the text runs in one column through every scene, so the fan never travels across it:
   *  it rides inside the picture that is on screen, turning and settling in as that picture arrives,
   *  and fades with it as it leaves. */
  function phonePose(): { p: Pose | null; lead: number; a: number } {
    const vh = innerHeight;
    let best = -1, bestV = 0;
    scenes.forEach((sc, i) => {
      const r = sc.el.getBoundingClientRect();
      const v = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, Math.min(r.height, vh));
      if (v > bestV) { bestV = v; best = i; }
    });
    if (best < 0) return { p: null, lead: Math.max(0, current), a: 0 };
    const p = live(scenes[best]);
    const k = smooth(clamp(bestV / 0.7));
    p.yaw += (1 - k) * 40; p.scale *= 0.88 + 0.12 * k;
    return { p, lead: best, a: k };
  }

  /** The pose for this scroll position, and which scene leads (for the finish). */
  function poseAt(y: number): { p: Pose | null; lead: number; a?: number } {
    const vh = innerHeight, n = scenes.length;
    if (!n) return { p: null, lead: -1 };
    if (isPhone()) return phonePose();
    const fly = 0.5 * vh;
    const first = scenes[0];
    if (y < first.yIn) {
      if (first.yIn < 0.3 * vh) return { p: live(first), lead: 0 };
      const t = (y - (first.yIn - fly)) / fly;
      return t <= 0 ? { p: null, lead: 0 } : { p: mix(away(live(first), -1), live(first), smooth(clamp(t))), lead: 0 };
    }
    for (let i = 0; i < n; i++) {
      const a = scenes[i], b = scenes[i + 1];
      if (y <= a.yOut) return { p: live(a), lead: i };
      if (!b) {
        const t = (y - a.yOut) / fly;
        return t >= 1 ? { p: null, lead: i } : { p: mix(live(a), away(live(a), 1), smooth(clamp(t))), lead: i };
      }
      if (y < b.yIn) {
        const gap = b.yIn - a.yOut;
        if (gap <= 1.3 * vh) {
          const t = smooth(clamp((y - a.yOut) / gap));
          return { p: mix(live(a), live(b), t), lead: t < 0.5 ? i : i + 1 };
        }
        if (y < a.yOut + fly) return { p: mix(live(a), away(live(a), 1), smooth(clamp((y - a.yOut) / fly))), lead: i };
        if (y > b.yIn - fly) return { p: mix(away(live(b), -1), live(b), smooth(clamp((y - (b.yIn - fly)) / fly))), lead: i + 1 };
        return { p: null, lead: i };
      }
    }
    return { p: null, lead: n - 1 };
  }

  // start as 'shown' so the very first empty frame hides the canvas (a page with no scenes never shows the fan)
  let shown = true;
  function frame() {
    if (!fan) return;
    const { p, lead, a = 1 } = poseAt(scrollY);
    current = lead;
    const want = (scenes[lead]?.el.dataset.fanFinish as FinishId | undefined) || pageFinish;
    if (want !== worn) { worn = want; fan.setFinish(want); }
    const s: FanState = fan.state;
    if (!p) {
      if (shown) { shown = false; s.opacity = 0; canvas.style.opacity = '0'; fan.setActive(false); }
      return;
    }
    if (!shown) { shown = true; fan.setActive(true); canvas.style.opacity = '1'; }
    s.x = p.x + offset.x; s.y = p.y; s.scale = p.scale; s.pitch = p.pitch; s.yaw = p.yaw + offset.yaw; s.roll = p.roll;
    s.spin = p.spin; s.explode = p.explode; s.light = p.light; s.upper = p.upper; s.day = p.day; s.opacity = a;
    s.r = p.r; s.g = p.g; s.b = p.b;
  }

  (async () => {
    try {
      measure();
      // a page with no scene for the fan (an article, a policy) loads no 3D at all
      if (!document.querySelector('[data-fan]')) { canvas.remove(); resolve(null); return; }
      const { createFan } = await import('../fan/fan');
      const first = scenes[0]?.finish ?? pageFinish;
      worn = first;
      fan = createFan({ canvas, finish: first, maxDpr: isPhone() ? 1.5 : 2, reduceMotion: false,
        onReady: () => document.body.classList.add('jfan-on') });
      addEventListener('pointermove', (e) => fan?.pointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)), { passive: true });
      gsap.ticker.add(frame);
      const re = () => { measure(); frame(); };
      addEventListener('resize', re);
      document.fonts?.ready.then(re);
      addEventListener('load', re);
      new ResizeObserver(re).observe(document.body);
      frame();
      resolve(fan);
    } catch (err) {
      console.warn('[journey] 3D fan unavailable, keeping the pictures', err);
      canvas.remove();
      resolve(null);
    }
  })();
  return api;
}

let only: Journey | null | undefined;
/** The page's one journey (made on first call; later calls return the same one). */
export function journey(finish: FinishId = 'midnight'): Journey | null {
  if (only === undefined) only = initJourney({ finish, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches });
  return only;
}
