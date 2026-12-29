import './styles.css';
import './shell/shell.css';
import './shell/content.css';
import './home.css';
import { initShell } from './shell/shell';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { FINISHES, lightsFor, type Finish, type Light } from './data';
import type { FanApi, FanState } from './fan/types';

gsap.registerPlugin(ScrollTrigger);
initShell();

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => innerWidth < 900;
if (reduce) root.classList.add('rm');

const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const pad2 = (n: number) => String(n).padStart(2, '0');

/* ------------------------------------------------------------ smooth scroll */

let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ duration: 1.2, easing: (t) => 1 - Math.pow(2, -10 * t), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToEl = (el: Element) => (lenis ? lenis.scrollTo(el as HTMLElement, { duration: 1.5 }) : el.scrollIntoView());
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href')!;
  const el = id === '#top' ? document.body : $(id);
  if (!el) return;
  e.preventDefault();
  scrollToEl(el);
});

/* ------------------------------------------------------------ the 3D fan */

let fan: FanApi | null = null;
const fanState = (): FanState | null => fan?.state ?? null;
/** An offset added on top of the scroll pose: the fan slides out and in when the finish changes. */
const slide = { x: 0, yaw: 0, spin: 0 };
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------ worlds */

// a fresh visit opens on the first finish; a refresh keeps the finish you were on; a link can name one (?finish=walnut)
let cur = 0;
{
  const q = new URLSearchParams(location.search).get('finish');
  const k = FINISHES.findIndex((f) => f.id === (q || sessionStorage.getItem('ab-finish')));
  if (k >= 0) cur = k;
}
// we put the scroll back ourselves once the page has laid out, so the browser must not jump first
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('pagehide', () => sessionStorage.setItem('ab-scroll', String(Math.round(lenis ? lenis.scroll : scrollY))));
let lightSel = 0; // ring colour chosen with the dots
let lastHue = -1;
let LIGHTS: Light[] = lightsFor(FINISHES[cur].id); // the three ring colours of the active finish
const giant = $('#giant');

function setWorld(f: Finish) {
  for (const k of ['w', 't', 'x', 'd', 'p', 'a', 'g'] as const) root.style.setProperty(`--${k}`, f[k]);
  $<HTMLMetaElement>('meta[name="theme-color"]').content = f.w;
}

/** Size the giant word so it spans most of the width but never more than ~62% of the height. */
const giantRef = $('#giantRef');
function sizeGiant() {
  const rows = $$('.gline', giant);
  if (!rows.length) return;
  giant.style.setProperty('--gs', '100px');
  const w = Math.max(...rows.map((r) => r.getBoundingClientRect().width));
  const targetW = innerWidth * (isPhone() ? 0.92 : 0.8);
  const byW = (100 * targetW) / Math.max(1, w);
  const byH = (innerHeight * (isPhone() ? 0.4 : 0.7)) / (0.84 * rows.length);
  const gs = Math.min(byW, byH);
  root.style.setProperty('--gs', `${gs}px`);
  giant.style.removeProperty('--gs');
  // the reflection sits just under the letters' baseline
  requestAnimationFrame(() => { giantRef.style.top = `${giant.offsetTop + giant.offsetHeight - 4}px`; });
}

/** Each letter is a stack of layers set back in depth, so it reads as a solid block and shows its sides when it turns. */
const LAYERS = isPhone() ? 8 : 16;
function setGiant(lines: string[]) {
  const word = document.createElement('div');
  word.className = 'word';
  for (const line of lines) {
    const row = document.createElement('div');
    row.className = 'gline';
    for (const ch of line.toUpperCase()) {
      const c = ch === ' ' ? '\u00a0' : ch;
      const s = document.createElement('span');
      s.className = 'ch';
      let html = `<span class="f">${c}</span>`;
      for (let i = 1; i <= LAYERS; i++) html += `<span class="b${i === LAYERS ? ' last' : ''}" style="--i:${(i * 16) / LAYERS}" aria-hidden="true">${c}</span>`;
      s.innerHTML = html;
      row.appendChild(s);
    }
    word.appendChild(row);
  }
  giant.replaceChildren(word);
  giantRef.innerHTML = `<span>${lines[lines.length - 1].toUpperCase()}</span>`;
  sizeGiant();
  return $$('.ch', giant);
}

/** The app screens are real captures in the app's warm copper theme. Turning their hue and saturation
    towards the finish's accent shows the app dressed in the same colour as the page. */
const APP_HSL = [24, 0.6] as const; // the app's copper accent
function hsl(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function tintScreens(accent: string) {
  const [h, s] = hsl(accent);
  const rot = h - APP_HSL[0];
  const sat = Math.max(0.7, Math.min(1.3, s / APP_HSL[1]));
  document.documentElement.style.setProperty('--appf', `hue-rotate(${rot.toFixed(0)}deg) saturate(${sat.toFixed(2)})`);
}

function fillFinish(i: number) {
  const f = FINISHES[i];
  const prev = FINISHES[(i + 7) % 8], next = FINISHES[(i + 1) % 8];
  $('#whoSub').innerHTML = `<b>${f.sub[0]}</b>${f.sub[1]}`;
  $('#whoName').textContent = f.name;
  $('#whoLine').textContent = f.line;
  $('#heroTag').textContent = f.word;
  LIGHTS = lightsFor(f.id); lightSel = 0; buildLights();
  tintScreens(f.a);
  $('#sidePrev').textContent = prev.word;
  $('#sideNext').textContent = next.word;
  $('#sidePrev').setAttribute('aria-label', `Previous finish: ${prev.name}`);
  $('#sideNext').setAttribute('aria-label', `Next finish: ${next.name}`);
  $('#flag').style.left = `${(i / 7) * 100}%`;
  $$('#ticks em').forEach((e, k) => e.classList.toggle('on', k === i));
  // detail
  $('#detName').textContent = f.word;
  $('#detCopy').textContent = f.desc;
  $('#detBlades').textContent = f.blades;
  $('#detBody').textContent = f.body;
  $('#lbCanopy').textContent = f.body;
  $('#lbRod').textContent = `${f.body}, to match`;
  $('#lbBlade').textContent = f.blades;
  const sel = document.querySelector<HTMLSelectElement>('#finishSelect');
  if (sel) sel.value = f.id;
  // the hero button and the reserve links follow the finish on screen
  $('#heroAdd').dataset.add = f.id;
  document.querySelectorAll<HTMLAnchorElement>('[data-finish-link]').forEach((a) => { a.href = `${a.dataset.finishLink}?finish=${f.id}`; });
}

/* The wipe: the new world arrives from the side, contour lines running along its edge. */
const wipe = $('#wipe');
(() => {
  let lines = '';
  for (let k = 0; k < 14; k++) {
    const o = 30 + k * 16;
    lines += `<path d="M${o} 0 C ${o + 70} 160, ${o - 50} 330, ${o + 30} 480 S ${o - 40} 760, ${o + 20} 900" fill="none" stroke="var(--wt)" stroke-width="${k % 4 ? 1 : 2}" vector-effect="non-scaling-stroke" opacity="${(0.25 + k * 0.05).toFixed(2)}"/>`;
  }
  const edge = 'M260 0 C 330 160, 210 330, 290 480 S 220 760, 280 900';
  $('svg', wipe).innerHTML = `<defs><filter id="wg" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="14"/></filter></defs><path d="${edge} L1300 900 L1300 0 Z" fill="var(--ww)"/><path d="${edge}" fill="none" stroke="#fff" stroke-width="26" opacity=".55" filter="url(#wg)"/><path d="${edge}" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>${lines}`;
})();

let busy = false;
function setFinish(i: number, dir = 0) {
  i = (i + 8) % 8;
  if (busy || i === cur) return;
  if (!dir) dir = i > cur ? 1 : -1;
  const f = FINISHES[i];
  const swap = () => {
    cur = i;
    sessionStorage.setItem('ab-finish', f.id);
    setWorld(f);
    fillFinish(i);
    fan?.setFinish(f.id, true);
  };
  if (reduce) { swap(); setGiant(f.rows); return; }
  busy = true;
  const W = innerWidth;
  wipe.style.setProperty('--ww', f.w);
  wipe.style.setProperty('--wt', f.t);
  gsap.set(wipe, { scaleX: dir, transformOrigin: '50% 50%', x: dir > 0 ? W * 1.1 : -W * 1.1 - W * 0.35 });
  const tl = gsap.timeline({ onComplete: () => { busy = false; } });
  // out: letters flip away, the fan slides off and spins down
  tl.to($('.word', giant), { '--ry': `${-38 * dir}deg`, '--wx': `${-innerWidth * 0.18 * dir}px`, duration: 0.7, ease: 'power2.in' }, 0)
    .to($$('.ch', giant), { rotateY: -70 * dir, opacity: 0, duration: 0.55, ease: 'power2.in', stagger: { each: 0.035, from: dir > 0 ? 'start' : 'end' } }, 0.08)
    .to(giantRef, { opacity: 0, duration: 0.4 }, 0)
    .to(slide, { x: -1.9 * dir, yaw: -50 * dir, duration: 0.75, ease: 'power2.in' }, 0)
    .to(wipe, { x: dir > 0 ? -W * 0.35 : 0, duration: 1.05, ease: 'power3.inOut' }, 0.1)
    .call(() => {
      swap();
      gsap.set(wipe, { x: W * 2 });
      const chars = setGiant(f.rows);
      gsap.fromTo($('.word', giant), { '--ry': `${38 * dir}deg`, '--wx': `${innerWidth * 0.18 * dir}px` }, { '--ry': '0deg', '--wx': '0px', duration: 1.2, ease: 'expo.out' });
      gsap.fromTo(chars, { rotateY: 70 * dir, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: { each: 0.045, from: dir > 0 ? 'start' : 'end' } });
      gsap.to(giantRef, { opacity: 0.16, duration: 0.8, delay: 0.3 });
      gsap.from(['#whoSub', '#whoName', '#whoLine'], { y: 18, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
    }, [], 1.12)
    .set(slide, { x: 1.9 * dir, yaw: 60 * dir }, 1.12)
    .to(slide, { x: 0, yaw: 0, duration: 1.1, ease: 'expo.out' }, 1.14);
}

/* ------------------------------------------------------------ hero controls */

const ticks = $('#ticks');
ticks.insertAdjacentHTML('afterbegin',
  Array.from({ length: 29 }, (_, k) => `<i class="${k % 4 ? '' : 'big'}" style="left:${(k / 28) * 100}%"></i>`).join('') +
  FINISHES.map((_, k) => `<em style="left:${(k / 7) * 100}%">${k + 1}</em>`).join(''));
ticks.addEventListener('click', (e) => {
  const r = ticks.getBoundingClientRect();
  setFinish(Math.round(clamp((e.clientX - r.left) / r.width) * 7));
});
$('#prev').addEventListener('click', () => setFinish(cur - 1, -1));
$('#next').addEventListener('click', () => setFinish(cur + 1, 1));
$('#sidePrev').addEventListener('click', () => setFinish(cur - 1, -1));
$('#sideNext').addEventListener('click', () => setFinish(cur + 1, 1));
addEventListener('keydown', (e) => {
  if (scrollY > innerHeight * 0.6 || (e.target as HTMLElement).closest('input,select,textarea')) return;
  if (e.key === 'ArrowRight') setFinish(cur + 1, 1);
  if (e.key === 'ArrowLeft') setFinish(cur - 1, -1);
});

// the active finish's three ring colours, shown in the night scene
function buildLights() {
  $('#lightSteps').innerHTML = LIGHTS.map((l) => `<li style="--c:${l.hex}"><i></i>${l.name}</li>`).join('');
  lastHue = -1;
}
let lightBoost = 0; // kept for the hero light maths; no picker now


/* ------------------------------------------------------------ finish cards */

(() => {
  // every card gets its own wind map: contour lines drawn from its own seed
  const lines = (seed: number) => {
    let d = '';
    const a = 10 + (seed % 4) * 6, ph = seed * 1.7, n = 14 + (seed % 3) * 3, gap = 330 / n;
    for (let k = 0; k < n; k++) {
      const y = 6 + k * gap, w = Math.sin(ph + k * 0.45) * a;
      d += `<path d="M-10 ${y.toFixed(1)} C 70 ${(y - w).toFixed(1)}, 130 ${(y + w * 1.2).toFixed(1)}, 190 ${(y + w * 0.2).toFixed(1)} S 290 ${(y - w * 0.9).toFixed(1)}, 320 ${(y + w * 0.4).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="${k % 4 ? 0.8 : 1.5}" vector-effect="non-scaling-stroke"/>`;
    }
    return `<svg viewBox="0 0 300 330" preserveAspectRatio="none">${d}</svg>`;
  };
  $('#row').innerHTML = FINISHES.map((f, i) => `
    <button class="card" type="button" data-i="${i}" style="--cw:${f.w};--ct:${f.g};--cx:${f.x};--spin:${9 + i * 1.3}s;--tilt:${(i % 2 ? -1 : 1) * (2 + (i % 3))}deg" aria-label="Show ${f.name}">
      <span class="card-clip"><span class="card-fill"></span><span class="card-lines">${lines(i + 1)}</span><span class="card-num" aria-hidden="true">${i + 1}</span></span>
      <img src="img/cut/${f.id}.webp" alt="" loading="lazy" width="832" height="461">
      <span class="card-txt"><span><b>${f.word}</b><span>${f.sub[0]}</span></span><i>${pad2(i + 1)}</i></span>
    </button>`).join('');
  const row = $('#row');
  $$<HTMLButtonElement>('.card').forEach((c) => {
    // the colour floods in from where the pointer enters and drains out where it leaves
    const at = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
      c.style.setProperty('--s', String((Math.hypot(r.width, r.height) * 2.3) / 40));
    };
    c.addEventListener('pointerenter', at);
    c.addEventListener('pointerleave', at);
    c.addEventListener('click', () => {
      setFinish(+c.dataset.i!);
      scrollToEl(document.body);
    });
  });
  const step = () => ($('.card') as HTMLElement).offsetWidth + 16;
  $('#rowPrev').addEventListener('click', () => row.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  $('#rowNext').addEventListener('click', () => row.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  if (!reduce) gsap.from('.card', { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.row', start: 'top 85%' } });
})();

{
  const sel = document.querySelector<HTMLSelectElement>('#finishSelect');
  if (sel) sel.innerHTML = FINISHES.map((f) => `<option value="${f.id}">${f.name}</option>`).join('');
}

/* ------------------------------------------------------------ opening */

function intro(): Promise<void> {
  const el = $('#intro');
  if (reduce || sessionStorage.getItem('ab-intro')) { el.remove(); return Promise.resolve(); }
  sessionStorage.setItem('ab-intro', '1');
  el.classList.add('is-on');
  return new Promise((done) => {
    const tl = gsap.timeline({ onComplete: () => { el.remove(); done(); } });
    // the name alone is the logo: it settles from wide spacing while a hairline draws beneath it
    tl.from('.intro-word', { opacity: 0, letterSpacing: '0.35em', filter: 'blur(8px)', duration: 1.1, ease: 'expo.out' })
      .from('.intro-line', { scaleX: 0, duration: 0.8, ease: 'power2.inOut' }, 0.3)
      .to(el, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 1.45);
    const skip = () => tl.progress(1);
    el.addEventListener('click', skip, { once: true });
    addEventListener('keydown', skip, { once: true });
  });
}

/* ------------------------------------------------------------ nav */

let lastY = 0;
const nav = $('#nav');
function navTick(y: number) {
  nav.classList.toggle('is-hidden', y > innerHeight * 0.8 && y > lastY + 2);
  if (y < lastY - 2) nav.classList.remove('is-hidden');
  // text colour follows what is under the nav: the world, the deep section, or the pale page
  const under = [...document.querySelectorAll<HTMLElement>('main > section, footer')].find((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  const dark = under && under.matches('.detail, .light, .footer') && !(under.matches('.light') && under.getBoundingClientRect().bottom < innerHeight * 0.6);
  const c = !under || under.matches('.hero, .register') ? 'var(--x)' : dark ? 'var(--p)' : 'var(--d)';
  nav.style.setProperty('--navc', c);
  // the footer carries its own logo and links, so the floating bar steps aside over it
  nav.classList.toggle('is-away', !!under && under.matches('.footer'));
  lastY = y;
}

/* ------------------------------------------------------------ choreography: one pose per scroll position */

type Pose = Partial<FanState> & { night?: number; halo?: number; hue?: number; lw?: number; labels?: number };
const BASE: Required<Pose> = {
  x: 0, y: -0.1, scale: 1.62, pitch: 17, yaw: -8, roll: 0, spin: 0.3, explode: 0,
  light: 0.35, r: 1, g: 0.78, b: 0.52, upper: 0, day: 1, opacity: 1,
  night: 0, halo: 0, hue: 0, lw: 0, labels: 0,
};
const KEYS_N = Object.keys(BASE) as (keyof Pose)[];

interface Key { y: () => number; pose: Pose }
const top = (sel: string) => () => $(sel).getBoundingClientRect().top + scrollY;
const span = (sel: string, at: number) => () => {
  const el = $(sel);
  return el.getBoundingClientRect().top + scrollY + at * (el.offsetHeight - innerHeight);
};
const vh = (n: number) => innerHeight * n;

function keys(): Key[] {
  const ph = isPhone();
  // One continuous journey: the fan never leaves between the detail, the night light and the craft;
  // it steps aside for the app and Miro, then returns beside the details.
  return [
    { y: () => 0, pose: ph ? { y: 0.1, scale: 1.2 } : {} },
    { y: () => top('.detail')() - vh(0.1), pose: { x: ph ? 0 : 0.3, y: ph ? 0.3 : 0.0, scale: ph ? 0.9 : 1.15, pitch: 26, yaw: 32, spin: 0.22 } },
    { y: () => top('.detail')() + vh(0.25), pose: ph ? { pitch: 30, yaw: 38, y: 0.95, scale: 0.8 } : { pitch: 30, yaw: 38 } },
    // into the night: it drifts to the centre and tilts until we look up at it from below
    { y: span('.light', 0.0), pose: { x: 0, y: ph ? -0.1 : -0.2, scale: ph ? 0.85 : 0.98, pitch: 55, yaw: 12, night: 0.6, day: 0.55, light: 0.5 } },
    { y: span('.light', 0.1), pose: { y: ph ? -0.24 : -0.36, scale: ph ? 0.74 : 0.84, pitch: 72, yaw: 0, night: 0.9, day: 0.3, light: 0.8, spin: 0.14 } },
    { y: span('.light', 0.24), pose: { night: 1, day: 0.12, light: 1, upper: 0.9, halo: 0.6, lw: 0.6 } },
    { y: span('.light', 0.4), pose: { halo: 1, lw: 1, hue: 0 } },
    { y: span('.light', 0.95), pose: { hue: 2 } },
    { y: span('.light', 1.0), pose: { hue: 2, halo: 1 } },
    // the craft: it comes down from the ceiling and opens up
    { y: span('.inside', 0.0), pose: { night: 0.4, day: 0.55, halo: 0, lw: 0, hue: 0, light: 0.45, upper: 0.3, pitch: 10, scale: ph ? 1.0 : 1.5, x: ph ? -0.25 : -0.3, y: ph ? 0.14 : 0.0, spin: 0 } },
    { y: span('.inside', 0.12), pose: { night: 0, day: 0.8 } },
    { y: span('.inside', 0.55), pose: { explode: 1, labels: 1, yaw: 25, scale: ph ? 1.75 : 1.8, y: ph ? 0.1 : -0.06 } },
    { y: span('.inside', 0.9), pose: { explode: 1, labels: 1 } },
    { y: span('.inside', 1.0), pose: { explode: 0, labels: 0, opacity: 1 } },
    // it rises out of the way as the phone arrives
    { y: () => top('.control')() - vh(0.15), pose: { opacity: 0, y: 0.7, scale: 0.6, yaw: 60, spin: 0.3 } },
  ];
}

let K: { y: number; p: Required<Pose> }[] = [];
function buildKeys() {
  let acc = { ...BASE };
  K = keys().map((k) => {
    acc = { ...acc, ...k.pose };
    return { y: k.y(), p: { ...acc } };
  }).sort((a, b) => a.y - b.y);
  sizeGiant();
}

function poseAt(y: number): Required<Pose> {
  if (y <= K[0].y) return K[0].p;
  for (let i = 1; i < K.length; i++) {
    if (y <= K[i].y) {
      const a = K[i - 1], b = K[i];
      const t = smooth(clamp((y - a.y) / Math.max(1, b.y - a.y)));
      const o = {} as Required<Pose>;
      for (const k of KEYS_N) (o as Record<string, number>)[k] = lerp(a.p[k] as number, b.p[k] as number, t);
      return o;
    }
  }
  return K[K.length - 1].p;
}

const mixRGB = (h: number) => {
  const k = Math.min(1, Math.floor(h));
  const t = clamp(h - k);
  const A = LIGHTS[k].rgb, B = LIGHTS[k + 1].rgb;
  return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
};
const toHex = (c: readonly number[]) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');

const glow = $('#glow');
const lightPin = $('.light-pin');
const labelEls = $$<HTMLLIElement>('#labels li');
const labelsSvg = $('#labelsSvg');
const fallback = $('#fanFallback');
const fanCanvas = $<HTMLCanvasElement>('#fan');
let labelsOn = 0;

function apply(p: Required<Pose>) {
  root.style.setProperty('--night', p.night.toFixed(3));
  const rgb = p.hue > 0 ? mixRGB(p.hue) : (LIGHTS[lightSel].rgb as readonly number[]);
  if (Math.abs(p.hue - lastHue) > 0.002) {
    lastHue = p.hue;
    root.style.setProperty('--lc', toHex(p.hue > 0 ? rgb : LIGHTS[0].rgb));
    const on = Math.round(p.hue);
    $$('#lightSteps li').forEach((s, j) => s.classList.toggle('is-on', j === on));
  }
  glow.style.setProperty('--go', clamp(p.halo * 1.4).toFixed(3));
  lightPin.style.setProperty('--lw', p.lw.toFixed(3));
  const s = fanState();
  const heroLight = clamp(p.light + lightBoost * 0.55 * (1 - p.night));
  if (s) {
    s.x = p.x + slide.x; s.y = p.y; s.scale = p.scale; s.pitch = p.pitch; s.yaw = p.yaw + slide.yaw; s.roll = p.roll;
    s.spin = p.spin; s.explode = p.explode; s.light = heroLight; s.upper = p.upper; s.day = p.day; s.opacity = p.opacity;
    s.r = rgb[0]; s.g = rgb[1]; s.b = rgb[2];
    fanCanvas.style.opacity = p.opacity.toFixed(3);
    fan!.setActive(p.opacity > 0.01);
  } else {
    fallback.style.opacity = root.classList.contains('no-webgl') ? String(p.opacity * (p.pitch < 40 ? 1 : 0)) : '0';
    fallback.style.transform = `translate(calc(-50% + ${(p.x + slide.x) * 50}vw), -50%)`;
  }
  labelsOn = p.labels;
}

function drawLabels() {
  if (!fan || labelsOn < 0.01) {
    if (labelsSvg.innerHTML) { labelsSvg.innerHTML = ''; labelEls.forEach((l) => (l.style.opacity = '0')); }
    return;
  }
  const A = fan.anchors();
  const ph = isPhone();
  let svg = '';
  let prevY = -1e9;
  const list = ph ? [...labelEls].sort((p, q) => (A[p.dataset.k as keyof typeof A]?.y ?? 0) - (A[q.dataset.k as keyof typeof A]?.y ?? 0)) : labelEls;
  list.forEach((li, i) => {
    const a = A[li.dataset.k as keyof typeof A];
    if (!a) return;
    const side = ph ? 1 : i % 2 ? 1 : -1;
    const lx = a.x + side * (ph ? 46 : 150);
    let ly = a.y - 10;
    if (ph) { ly = Math.max(ly, prevY + 40); prevY = ly; }
    const show = clamp(labelsOn * 1.6 - i * 0.1);
    li.style.opacity = String(show);
    li.style.transform = `translate(${side > 0 ? lx + 8 : lx - li.offsetWidth - 8}px, ${ly - 12}px)`;
    li.style.textAlign = side > 0 ? 'left' : 'right';
    const len = Math.hypot(lx - a.x, ly - a.y);
    svg += `<circle cx="${a.x}" cy="${a.y}" r="${2.5 * show}"/><path d="M${a.x} ${a.y} L${lx} ${ly}" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - show)}"/>`;
  });
  labelsSvg.innerHTML = svg;
}

const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
if (!reduce) addEventListener('pointermove', (e) => { tilt.tx = (e.clientX / innerWidth) * 2 - 1; tilt.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
function frame() {
  const y = lenis ? lenis.scroll : scrollY;
  tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06;
  const w = giant.firstElementChild as HTMLElement | null;
  if (w && !busy) { w.style.setProperty('--ry', `${(tilt.x * 9).toFixed(2)}deg`); w.style.setProperty('--rx', `${(-tilt.y * 5 + 4).toFixed(2)}deg`); }
  navTick(y);
  apply(poseAt(y));
  drawLabels();
}

/* ------------------------------------------------------------ the craft: its words float above the 3D fan,
   so the blades slide behind them rather than across them */
(() => {
  const words = $('.inside-text');
  words.classList.add('lux', 'floating');
  document.body.appendChild(words);
  ScrollTrigger.create({ trigger: '.inside', start: 'top 35%', end: 'bottom 65%', toggleClass: { targets: words, className: 'is-on' } });
})();

/* ------------------------------------------------------------ the app: steps and real screens */

const ctlSteps = $$('#controlSteps li');
const screens = $$('.scr');
let curStep = 0;
function showStep(i: number) {
  if (i === curStep) return;
  curStep = i;
  ctlSteps.forEach((l, j) => l.classList.toggle('is-on', j === i));
  screens.forEach((s, j) => s.classList.toggle('is-on', j === i));
}
ScrollTrigger.matchMedia({
  '(min-width: 900px)': () => {
    ScrollTrigger.create({ trigger: '.control', start: 'top top', end: 'bottom bottom', onUpdate: (s) => showStep(Math.min(3, Math.floor(s.progress * 4.3))) });
  },
});
ctlSteps.forEach((l, i) => l.addEventListener('click', () => showStep(i)));
// on a phone the screens take turns while the section is in view
ScrollTrigger.matchMedia({
  '(max-width: 899px)': () => {
    let timer = 0;
    const st = ScrollTrigger.create({ trigger: '.phone', start: 'top 85%', end: 'bottom 15%', onToggle: (s) => {
      clearInterval(timer);
      if (s.isActive && !reduce) timer = window.setInterval(() => showStep((curStep + 1) % screens.length), 2800);
    } });
    return () => { clearInterval(timer); st.kill(); };
  },
});

/* ------------------------------------------------------------ Miro: the app's dotted globe */

(async () => {
  const cv = $<HTMLCanvasElement>('#globe');
  const ctx = cv.getContext('2d')!;
  const { MODE_FRAMES, resolvePreset } = await import('thinking-orbs/engine');
  const base = 64;
  const { mode, speed, opts } = resolvePreset('searching', base);
  const dpr = Math.min(2, devicePixelRatio || 1);
  const S = 440;
  cv.width = S * dpr; cv.height = S * dpr;
  const draw = (time: number) => {
    const f = MODE_FRAMES[mode](base, time, opts);
    const k = (S * dpr) / base;
    ctx.clearRect(0, 0, cv.width, cv.height);
    // the globe takes the active finish's colours: pale tint in front, its glint further back
    const hx = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const fin = FINISHES[cur];
    const front = hx(fin.d), back = hx(fin.a).map((v) => v + (255 - v) * 0.45);
    const col = (white: number, a: number) => {
      const w = 1 - Math.min(1, Math.max(0, white));
      const c = back.map((b, i) => Math.round(b + (front[i] - b) * w));
      return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    };
    for (const l of f.lines) { ctx.strokeStyle = col(l.white, l.a ?? 1); ctx.lineWidth = l.w * k; ctx.beginPath(); ctx.moveTo(l.x1 * k, l.y1 * k); ctx.lineTo(l.x2 * k, l.y2 * k); ctx.stroke(); }
    for (const d of f.dots) { ctx.fillStyle = col(d.white, d.a ?? 1); ctx.beginPath(); ctx.arc(d.x * k, d.y * k, d.r * k, 0, Math.PI * 2); ctx.fill(); }
  };
  draw(0.6);
  if (reduce) return;
  let on = false;
  ScrollTrigger.create({ trigger: '.miro', start: 'top bottom', end: 'bottom top', onToggle: (st) => (on = st.isActive) });
  gsap.ticker.add((t) => { if (on) draw(t * speed); });
})();

(() => {
  const chat = $('#chat');
  const talks = [
    ['Miro, I can’t sleep.', 'I’ve dimmed the light to amber and slowed the fan. It turns off in an hour. Good night.'],
    ['It’s so warm this evening.', 'Speed four, with a gentle breeze. Tell me if it’s too much.'],
  ];
  const bubble = (who: 'me' | 'miro', text: string) => {
    const b = document.createElement('p');
    b.className = `bubble ${who}`;
    b.innerHTML = text.split(' ').map((w) => `<span class="wd">${w}</span>`).join(' ');
    chat.appendChild(b);
    return $$('.wd', b);
  };
  if (reduce) { talks[0].forEach((t, i) => bubble(i ? 'miro' : 'me', t).forEach((w) => w.classList.add('in'))); return; }
  const play = (n = 0) => {
    chat.innerHTML = '';
    const [q, a] = talks[n % talks.length];
    const tl = gsap.timeline({ onComplete: () => { gsap.delayedCall(2.6, () => play(n + 1)); } });
    const qw = bubble('me', q);
    tl.to(qw, { className: 'wd in', duration: 0.01, stagger: 0.12 }, 0.2);
    const aw = bubble('miro', a);
    gsap.set(aw[0].parentElement, { opacity: 0 });
    tl.to(aw[0].parentElement, { opacity: 1, duration: 0.4 }, '+=1');
    tl.to(aw, { className: 'wd in', duration: 0.01, stagger: 0.08 }, '<');
  };
  ScrollTrigger.create({ trigger: '.miro', start: 'top 70%', once: true, onEnter: () => play(0) });
})();

/* ------------------------------------------------------------ start */

setWorld(FINISHES[cur]);
fillFinish(cur);
setGiant(FINISHES[cur].rows);

async function start() {
  if (hasWebGL()) {
    try {
      const { createFan } = await import('./fan/fan');
      fan = createFan({ canvas: fanCanvas, finish: FINISHES[cur].id, maxDpr: isPhone() ? 1.5 : 2, reduceMotion: reduce });
      addEventListener('pointermove', (e) => fan?.pointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)), { passive: true });
    } catch (err) {
      console.warn('3D fan unavailable, showing the still picture.', err);
      root.classList.add('no-webgl');
    }
  } else root.classList.add('no-webgl');

  buildKeys();
  ScrollTrigger.addEventListener('refresh', buildKeys);
  addEventListener('resize', () => ScrollTrigger.refresh());
  gsap.ticker.add(frame);
  frame();
  await document.fonts.ready;
  sizeGiant();
  ScrollTrigger.refresh();
  // after a refresh, go back to where the visitor was; a fresh visit (or a #link) is left alone
  const back = Number(sessionStorage.getItem('ab-scroll') || 0);
  const reloaded = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';
  if (reloaded && back > 0 && !location.hash) {
    if (lenis) lenis.scrollTo(back, { immediate: true, force: true }); else scrollTo(0, back);
    ScrollTrigger.update();
  } else if (!location.hash) scrollTo(0, 0);
}

intro().then(() => {
  if (reduce) return;
  gsap.from($$('.ch', giant), { yPercent: 30, rotateX: -80, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.06 });
  gsap.from(giantRef, { opacity: 0, duration: 1.4, delay: 0.5 });
  gsap.from(slide, { x: 1.6, yaw: 70, duration: 1.6, ease: 'expo.out' });
});
start();
