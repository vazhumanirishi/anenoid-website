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
  /** a sticky child the fan holds still with while the scene is pinned */
  pin: HTMLElement | null;
  /** the scene takes the fan apart as it scrolls (data-fan-explode), with these part labels */
  explode: boolean;
  /** attitudes to turn through as the scene's range scrolls by (data-fan-seq="a | b | c") */
  seq: Partial<Pose>[] | null;
  /** scroll positions over which the sequence plays (data-fan-seq-range), else yIn..yOut */
  seqIn: number; seqOut: number;
  labels: HTMLLIElement[];
  svg: SVGSVGElement | null;
  top: number;
  h: number;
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
      // a scene can take its timing from an ancestor (data-fan-range="section"): the gallery's sticky
      // frame holds the fan while the whole buy section scrolls past
      const sel = el.dataset.fanRange;
      const rangeEl = (sel ? el.closest<HTMLElement>(sel) ?? document.querySelector<HTMLElement>(sel) : null) ?? el;
      const r = rangeEl.getBoundingClientRect();
      const top = r.top + sy, h = r.height, cy = top + h / 2;
      let yIn = cy - 0.62 * vh, yOut = cy - 0.38 * vh;
      // a tall scene (a hero) keeps the fan for as long as most of it is on screen
      if (h > 0.6 * vh) { yIn = top - 0.2 * vh; yOut = Math.max(yIn + 1, top + h - 0.85 * vh); }
      return {
        el, attitude,
        fixed: el.dataset.fanPose ? { ...parse(el.dataset.fanPose), ...(ph ? parse(el.dataset.fanPoseM) : {}) } : null,
        slot: sl[0] === 'right' || sl[0] === 'left' ? { side: sl[0], share: Number(sl[1]) || 0.45 } : null,
        finish: (el.dataset.fanFinish as FinishId) || null,
        pin: el.querySelector<HTMLElement>('[data-fan-pin]'),
        explode: el.hasAttribute('data-fan-explode'),
        seq: el.dataset.fanSeq ? el.dataset.fanSeq.split('|').map((x) => parse(x)) : null,
        ...(() => {
          const q = el.dataset.fanSeqRange ? document.querySelector<HTMLElement>(el.dataset.fanSeqRange) : null;
          if (!q) return { seqIn: Math.max(0, yIn), seqOut: Math.max(1, yOut) };
          const qr = q.getBoundingClientRect(), qt = qr.top + sy;
          return { seqIn: qt - 0.75 * vh, seqOut: Math.max(qt - 0.75 * vh + 1, qt + qr.height - 0.55 * vh) };
        })(),
        // labels may have been lifted out to a layer above the fan; they name their scene with data-of
        labels: [...document.querySelectorAll<HTMLLIElement>(`[data-labels][data-of="${el.id}"] li`), ...el.querySelectorAll<HTMLLIElement>('[data-labels]:not([data-of]) li')],
        svg: document.querySelector<SVGSVGElement>(`svg[data-labels-svg][data-of="${el.id}"]`) ?? el.querySelector<SVGSVGElement>('svg[data-labels-svg]'),
        top, h,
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
    if (s.seq && s.seq.length > 1) {
      const n = s.seq.length - 1;
      const held = s.el.dataset.fanAt;
      const k = held !== undefined ? Number(held) : clamp((scrollY - s.seqIn) / Math.max(1, s.seqOut - s.seqIn)) * n;
      const i = Math.min(n - 1, Math.floor(k)), f = smooth(clamp(k - i));
      const A = { ...BASE, ...att, ...s.seq[i] }, B = { ...BASE, ...att, ...s.seq[i + 1] };
      for (const key of NUM) p[key] = A[key] + (B[key] - A[key]) * f;
      // a picture that answers the fan's light (the room photo) follows it through --lit
      s.el.closest<HTMLElement>('[data-lit]')?.style.setProperty('--lit', clamp(p.light).toFixed(3));
      const view = Math.round(k);
      if (s.el.dataset.fanView !== String(view)) { s.el.dataset.fanView = String(view); s.el.dispatchEvent(new CustomEvent('fanview', { detail: view })); }
    }
    if (s.fixed) {
      Object.assign(p, s.fixed);
      // follows its scene up the screen; a pinned scene holds it still while its sticky child is pinned
      const top = s.pin ? s.pin.getBoundingClientRect().top : r.top;
      p.y = (s.fixed.y ?? 0) + (2 * -top) / vh;
      if (s.explode) {
        const t = clamp((scrollY - s.top) / Math.max(1, s.h - vh));
        p.explode = smooth(clamp((t - 0.1) / 0.4)) * (1 - smooth(clamp((t - 0.92) / 0.08)));
        p.yaw += t * 30;
      }
      return p;
    }
    let left = r.left, w = r.width;
    if (s.slot) { w = r.width * s.slot.share; left = s.slot.side === 'right' ? r.right - w : r.left; }
    const cx = left + w / 2, cy = r.top + r.height / 2;
    p.x = (2 * cx) / vw - 1;
    p.y = 1 - (2 * cy) / vh;
    // the sweep fills the slot's width, and never more than the slot's height allows at this angle
    const fit = Math.min(w * 0.94, r.height * 1.7);
    p.scale = p.scale * fit / (0.7 * m);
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

  /** the picture frame a scene's fan is cut to (data-fan-clip), if any */
  const frameEl = (sc: Scene | undefined): HTMLElement | null => {
    const el = sc?.el;
    if (!el || !el.hasAttribute('data-fan-clip')) return null;
    return (el.dataset.fanClip ? el.closest<HTMLElement>(el.dataset.fanClip) : null) ?? el;
  };
  const framed = (sc: Scene) => !!frameEl(sc) && !sc.fixed;
  /** how much of a scene's frame is on screen, in pixels of height */
  const seen = (sc: Scene) => { const r = frameEl(sc)!.getBoundingClientRect(); return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); };

  /** The pose for this scroll position, and which scene leads (for the finish). */
  function poseAt(y: number): { p: Pose | null; lead: number; a?: number; also?: number; t?: number } {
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
        // two framed pictures in a row: the fan never flies across the text between them. It stays inside
        // whichever picture shows more of itself, scrolling with it like a photograph, and the other shows its still
        if (framed(a) && framed(b)) return seen(b) > seen(a) ? { p: live(b), lead: i + 1 } : { p: live(a), lead: i };
        const gap = b.yIn - a.yOut;
        // a scene marked data-fan-leave lets the fan fly off rather than glide on over the text below it
        if (gap <= 1.3 * vh && !a.el.hasAttribute('data-fan-leave')) {
          const t = smooth(clamp((y - a.yOut) / gap));
          return { p: mix(live(a), live(b), t), lead: t < 0.5 ? i : i + 1, also: t < 0.5 ? i + 1 : i, t };
        }
        if (y < a.yOut + fly) {
          const t = clamp((y - a.yOut) / fly);
          // a band's fan leaves with its band: it rises and fades within the first third of a screen, never over the text
          if (a.el.hasAttribute('data-fan-leave')) return { p: mix(live(a), away(live(a), 1), smooth(t)), lead: i, a: 1 - smooth(clamp(t * 1.7)) };
          return { p: mix(live(a), away(live(a), 1), smooth(t)), lead: i };
        }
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
    const { p, lead, a = 1, also, t: glide } = poseAt(scrollY);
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
    drawLabels(scenes[lead], p.explode * a);
    // the scene holding the fan hides its still; every other scene keeps its picture, so no frame is left empty
    const near = scenes[lead] && (() => { const r = scenes[lead].el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })();
    // ...and while it glides between two pictures, neither shows its still, so the fan is never seen twice
    scenes.forEach((sc, i) => sc.el.classList.toggle('is-host', (i === lead && !!near && a > 0.3) || (i === also && !!p)));
    clipTo(lead, also, glide);
  }

  /** Part labels for a scene that takes the fan apart: a line from each part to its name. */
  let labelled: Scene | null = null;
  /** Once it has landed in a picture that asks for it (data-fan-clip), the fan is cut to that picture's frame,
      so it sits inside it; the cut eases open as it glides out to the next scene. */
  function clipTo(lead: number, also: number | undefined, glide: number | undefined) {
    const frameOf = (i: number | undefined) => {
      const el = i === undefined ? null : scenes[i]?.el;
      if (!el || !el.hasAttribute('data-fan-clip')) return null;
      return (el.dataset.fanClip ? el.closest<HTMLElement>(el.dataset.fanClip) : null) ?? el;
    };
    const A = frameOf(lead);
    let c = A ? 1 : 0;
    if (also !== undefined && glide !== undefined) {
      // gliding: the scene we lead holds the cut only as much as we are in it
      const lead_is_from = also > lead; // lead is the earlier scene while t < .5
      c = A ? (lead_is_from ? 1 - glide : glide) : 0;
      c = smooth(clamp((c - 0.5) * 2 + 0.5));
    }
    if (!A || c < 0.02 || isPhone()) { if (canvas.style.clipPath) canvas.style.clipPath = ''; return; }
    const r = A.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    const rad = parseFloat(getComputedStyle(A).borderTopLeftRadius) || 0;
    const big = 0; // fully open
    const k = (v: number) => (v * c + big * (1 - c)).toFixed(1);
    canvas.style.clipPath = `inset(${k(Math.max(0, r.top))}px ${k(Math.max(0, vw - r.right))}px ${k(Math.max(0, vh - r.bottom))}px ${k(Math.max(0, r.left))}px round ${k(rad)}px)`;
  }
  const SIDE: Record<string, number> = { canopy: -1, upper: -1, lower: -1, rod: 1, motor: 1, blade: 1 };
  function drawLabels(sc: Scene | undefined, on: number) {
    if (labelled && (labelled !== sc || on < 0.01)) {
      labelled.labels.forEach((l) => (l.style.opacity = '0'));
      if (labelled.svg) labelled.svg.innerHTML = '';
      labelled = null;
    }
    if (!fan || !sc || !sc.labels.length || on < 0.01) return;
    labelled = sc;
    const A = fan.anchors() as Record<string, { x: number; y: number } | undefined>;
    const ph = isPhone();
    const box = (sc.pin ?? sc.el).getBoundingClientRect();
    let svg = '';
    // top to bottom, alternating sides, each side keeping its labels a line apart and inside the screen
    const prev: Record<number, number> = { [-1]: -1e9, [1]: -1e9 };
    const list = [...sc.labels].sort((p, q) => (A[p.dataset.k!]?.y ?? 0) - (A[q.dataset.k!]?.y ?? 0));
    list.forEach((li, i) => {
      const a0 = A[li.dataset.k!];
      if (!a0) return;
      const a = { x: a0.x - box.left, y: a0.y - box.top };
      // fixed sides: canopy, ring and lower ring left; rod, motor and blades right
      const side = ph ? 1 : (SIDE[li.dataset.k!] ?? (i % 2 ? 1 : -1));
      const w = li.offsetWidth;
      // on a phone every name lines up just right of the fan's spine, so none lands on a blade
      const spine = (A.canopy?.x ?? a0.x) - box.left;
      let lx = ph ? Math.max(a.x, spine) + 46 : a.x + side * 150;
      // names stay clear of the words: the right column stops short of the text block
      const txt = document.querySelector<HTMLElement>(`.pin-float .inside-text, #${sc.el.id} .inside-text`);
      const right = !ph && txt ? txt.getBoundingClientRect().left - box.left - 40 : box.width - 24;
      lx = side > 0 ? Math.min(li.dataset.k === 'blade' && !ph ? right - w : lx, right - w) : Math.max(lx, w + 24);
      // the blades' name sits under the blades, never on them
      let ly = Math.max(a.y + (li.dataset.k === 'blade' ? (ph ? 40 : 46) : -10), prev[side] + (ph ? 34 : 58));
      prev[side] = ly;
      const show = clamp(on * 1.6 - i * 0.1);
      li.style.opacity = String(show);
      li.style.transform = `translate(${side > 0 ? lx + 8 : lx - li.offsetWidth - 8}px, ${ly - 12}px)`;
      li.style.textAlign = side > 0 ? 'left' : 'right';
      const len = Math.hypot(lx - a.x, ly - a.y);
      svg += `<circle cx="${a.x}" cy="${a.y}" r="${2.5 * show}"/><path d="M${a.x} ${a.y} L${lx} ${ly}" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - show)}"/>`;
    });
    if (sc.svg) sc.svg.innerHTML = svg;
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
