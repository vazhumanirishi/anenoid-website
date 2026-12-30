/**
 * The home page's motion, for every page: Lenis smooth scroll, the opening (the name settling over a hairline),
 * the wipe between pages (the next world arrives from the side, contour lines along its edge), giant extruded
 * letters that rise in and lean towards the pointer, the header that steps aside on the way down and takes the
 * colour of what is under it, and blocks that rise in as they arrive (expo out, as the home page's cards).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { logoLetters } from '../brand/logo';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => innerWidth < 900;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const html = document.documentElement;
const cssVar = (k: string) => getComputedStyle(document.body).getPropertyValue(k).trim();

export let lenis: Lenis | null = null;
export const tilt = { x: 0, y: 0, tx: 0, ty: 0 };

/* ------------------------------------------------------------ smooth scroll (the home page's settings) */
function initScroll() {
  if (reduce) return;
  lenis = new Lenis({ duration: 1.2, easing: (t) => 1 - Math.pow(2, -10 * t), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.hasAttribute('data-no-smooth')) return;
    const id = a.getAttribute('href')!;
    const el = id === '#top' || id === '#' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    lenis!.scrollTo(el, { duration: 1.5, offset: id === '#top' ? 0 : -((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 86) + 16) });
  });
}

/* ------------------------------------------------------------ the wipe */
/** The same drawing as the home page's finish wipe: a filled world with a glowing curved edge and contour lines. */
export function wipeSVG(): string {
  let lines = '';
  for (let k = 0; k < 14; k++) {
    const o = 30 + k * 16;
    lines += `<path d="M${o} 0 C ${o + 70} 160, ${o - 50} 330, ${o + 30} 480 S ${o - 40} 760, ${o + 20} 900" fill="none" stroke="var(--wt)" stroke-width="${k % 4 ? 1 : 2}" vector-effect="non-scaling-stroke" opacity="${(0.25 + k * 0.05).toFixed(2)}"/>`;
  }
  const edge = 'M260 0 C 330 160, 210 330, 290 480 S 220 760, 280 900';
  return `<svg viewBox="0 0 1300 900" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="pwg" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="14"/></filter></defs><path d="${edge} L1300 900 L1300 0 Z" fill="var(--ww)"/><path d="${edge}" fill="none" stroke="#fff" stroke-width="26" opacity=".55" filter="url(#pwg)"/><path d="${edge}" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>${lines}<rect x="1299" y="0" width="1" height="900" fill="var(--ww)"/></svg>`;
}

const PT = 'ab-pt';
let curtain: HTMLElement;
function makeCurtain(ww: string, wt: string) {
  curtain = document.createElement('div');
  curtain.className = 'pt';
  curtain.innerHTML = wipeSVG();
  curtain.style.setProperty('--ww', ww);
  curtain.style.setProperty('--wt', wt);
  document.body.appendChild(curtain);
  return curtain;
}

/** Leaving: the next world sweeps in from the right and covers the page, then we go. */
function initLeave() {
  if (reduce) return;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.noWipe !== undefined) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.protocol.indexOf('http') !== 0) return;
    if (u.pathname === location.pathname && u.search === location.search) return; // same page (#links scroll)
    if (/\.(xml|txt|webmanifest|pdf|png|jpe?g|webp|svg)$/i.test(u.pathname)) return;
    e.preventDefault();
    const ww = cssVar('--w') || '#4a2a86', wt = cssVar('--t') || '#dcc8ff';
    try { sessionStorage.setItem(PT, JSON.stringify([ww, wt])); } catch { /* private mode */ }
    const el = makeCurtain(ww, wt);
    const W = innerWidth;
    gsap.set(el, { x: W * 1.1 });
    gsap.to(el, { x: -W * 0.36, duration: 0.95, ease: 'power3.inOut', onComplete: () => { location.href = u.href; } });
  });
  // coming back with the back button: the page may be restored from memory still covered
  addEventListener('pageshow', (e) => { if (e.persisted) { $$('.pt').forEach((p) => p.remove()); html.classList.remove('pt-in'); } });
}

/** Arriving: either the wipe carries on off to the left, or (first page of a visit) the opening plays. */
function arrive(): Promise<void> {
  let carried: [string, string] | null = null;
  try { const v = sessionStorage.getItem(PT); if (v) carried = JSON.parse(v); sessionStorage.removeItem(PT); } catch { /* ignore */ }
  const first = !sessionStorage.getItem('ab-intro');
  const sub = html.dataset.page === 'sub';
  if (reduce) { html.classList.remove('pt-in'); try { sessionStorage.setItem('ab-intro', '1'); } catch { /* ignore */ } return Promise.resolve(); }
  if (carried) {
    const el = makeCurtain(carried[0], carried[1]);
    const W = innerWidth;
    gsap.set(el, { x: -W * 0.36 });
    html.classList.remove('pt-in');
    return new Promise((done) => {
      gsap.to(el, { x: -W * 1.55, duration: 1.05, ease: 'power3.inOut', delay: 0.05, onComplete: () => { el.remove(); } });
      gsap.delayedCall(0.45, done);
    });
  }
  if (first && sub) {
    try { sessionStorage.setItem('ab-intro', '1'); } catch { /* ignore */ }
    const el = document.createElement('div');
    el.className = 'intro is-on';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="intro-word">${logoLetters('il')}</div><i class="intro-line"></i>`;
    document.body.appendChild(el);
    html.classList.remove('pt-in');
    return new Promise((done) => {
      const tl = gsap.timeline({ onComplete: () => { el.remove(); done(); } });
      tl.from($('.intro-word', el), { opacity: 0, '--ls': 0.35, filter: 'blur(8px)', duration: 1.1, ease: 'expo.out' })
        .from($('.intro-line', el), { scaleX: 0, duration: 0.8, ease: 'power2.inOut' }, 0.3)
        .to(el, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 1.45);
      const skip = () => tl.progress(1);
      el.addEventListener('click', skip, { once: true });
      addEventListener('keydown', skip, { once: true });
    });
  }
  html.classList.remove('pt-in');
  return Promise.resolve();
}

/* ------------------------------------------------------------ giant extruded letters */
/** Turn a heading into the home page's letters: each one a stack of layers set back in depth. Words never break. */
export function extrude(el: HTMLElement, layers = isPhone() ? 6 : 12): HTMLElement[] {
  if (el.dataset.extruded) return $$('.ch', el);
  el.dataset.extruded = '1';
  el.classList.add('xh');
  el.setAttribute('aria-label', el.textContent!.replace(/\s+/g, ' ').trim());
  const chars: HTMLElement[] = [];
  const build = (text: string, em: boolean) => {
    const frag = document.createDocumentFragment();
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
      const w = document.createElement('span');
      w.className = 'gw' + (em ? ' em' : '');
      w.setAttribute('aria-hidden', 'true');
      for (const ch of part) {
        const s = document.createElement('span');
        s.className = 'ch';
        let h = `<span class="f">${ch}</span>`;
        for (let i = 1; i <= layers; i++) h += `<span class="b${i === layers ? ' last' : ''}" style="--i:${(i * 16) / layers}">${ch}</span>`;
        s.innerHTML = h;
        w.appendChild(s);
        chars.push(s);
      }
      frag.appendChild(w);
    });
    return frag;
  };
  const nodes = [...el.childNodes];
  el.textContent = '';
  for (const n of nodes) {
    if (n.nodeType === 3) el.appendChild(build(n.textContent!, false));
    else el.appendChild(build(n.textContent!, (n as Element).tagName === 'EM'));
  }
  return chars;
}

/** The letters rise in from below and fall back into place (the home page's entrance). */
export function riseIn(chars: HTMLElement[], stagger = 0.06) {
  if (reduce || !chars.length) return;
  gsap.from(chars, { yPercent: 30, rotateX: -80, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: Math.min(stagger, 1 / chars.length) });
}

/* ------------------------------------------------------------ header */
let lastY = 0;
function navTick(y: number) {
  const nav = $('#nav');
  if (!nav || nav.classList.contains('nav-world')) return;
  // the header never hides: it stays on screen the whole way down, as a compact bar
  const under = [...document.querySelectorAll<HTMLElement>('.band, .hero, .world, .deep, main > section, main > div, footer')].reverse().find((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  const onWorld = !!under && under.matches('.band, .hero, .world');
  const onDeep = !!under && under.matches('.deep');
  if (under?.matches('.world:not(.band):not(.hero)')) nav.style.setProperty('--navc', getComputedStyle(under).color);
  else nav.style.setProperty('--navc', onWorld ? 'var(--x)' : onDeep ? 'var(--p)' : 'var(--d)');
  nav.classList.toggle('on-world', onWorld);
  // once the page has moved, the bar takes a frosted ground in the colour of what is under it, so its
  // words never sit on top of the page's own words
  nav.classList.toggle('is-solid', y > 24);
  if (under) {
    let el: HTMLElement | null = under, bg = '';
    while (el && (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) { bg = getComputedStyle(el).backgroundColor; el = el.parentElement; }
    // the band and the worlds are painted with the app's fill (a gradient, no flat colour): the bar takes their purple
    const painted = getComputedStyle(under).backgroundImage !== 'none';
    if (painted && onWorld) nav.style.setProperty('--navbg', 'color-mix(in oklch, var(--w), var(--g) 14%)');
    else if (painted && onDeep) nav.style.setProperty('--navbg', 'var(--d)');
    else if (bg && bg !== 'rgba(0, 0, 0, 0)') nav.style.setProperty('--navbg', bg);
  }
  // in-page bars that stick to the top (the product page's section tabs) sit under the bar while it shows
  const shown = !nav.classList.contains('is-hidden') && !nav.classList.contains('is-away');
  document.body.classList.toggle('nav-shown', shown);
  // how much of the top the bar covers (it floats 24px down once the page moves), for sticky things below it
  document.documentElement.style.setProperty('--navh', `${Math.round(nav.classList.contains('is-solid') ? (innerWidth > 900 ? 24 : 12) + nav.offsetHeight : nav.offsetHeight)}px`);
  lastY = y;
}

/* ------------------------------------------------------------ cards: the world spreads from where the pointer came in */
export function initCards() {
  const at = (e: PointerEvent) => {
    const c = (e.target as HTMLElement).closest<HTMLElement>('.card-l');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    c.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  document.addEventListener('pointerover', at, { passive: true });
  document.addEventListener('pointerout', at, { passive: true });
}

/* ------------------------------------------------------------ start */
export interface MotionOpts {
  /** Called once the page is uncovered: the page's own entrance. */
  onReady?: () => void;
}

let readyResolve: () => void;
/** Resolves when the page is uncovered (after the opening or the wipe): pages start their own entrance on it. */
export const motionReady = new Promise<void>((r) => (readyResolve = r));

export function initMotion(opts: MotionOpts = {}) {
  const home = document.body.classList.contains('home');
  initLeave();
  if (home) { arrive().then(() => { opts.onReady?.(); readyResolve(); }); return; } // the home page drives its own scroll, letters and header

  initScroll();
  if (!reduce) addEventListener('pointermove', (e) => { tilt.tx = (e.clientX / innerWidth) * 2 - 1; tilt.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

  // the band's title becomes the giant extruded letters; they lean with the pointer like the home page's
  const title = $<HTMLElement>('.band .page-h');
  const chars = title ? extrude(title) : [];
  const fade = $$('.band .eyebrow, .band .page-lede, .band .byline, .band .page-head .btn, .band .crumbs');
  if (!reduce) gsap.set(fade, { opacity: 0, y: 18 });

  gsap.ticker.add(() => {
    tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06;
    if (title) { title.style.setProperty('--ry', `${(tilt.x * 6).toFixed(2)}deg`); title.style.setProperty('--rx', `${(-tilt.y * 4 + 3).toFixed(2)}deg`); }
    navTick(lenis ? lenis.scroll : scrollY);
  });

  initCards();
  // the closing chapter's name: extruded, rising in as it arrives
  for (const el of $$<HTMLElement>('.closer-giant')) {
    const ch = extrude(el);
    if (reduce) continue;
    if (!('IntersectionObserver' in window)) continue;
    gsap.set(ch, { opacity: 0 });
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      gsap.fromTo(ch, { yPercent: 30, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: 0.05 });
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
  }
  arrive().then(() => {
    riseIn(chars, 0.045);
    if (!reduce) gsap.to(fade, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.35 });
    opts.onReady?.();
    readyResolve();
    ScrollTrigger.refresh();
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
