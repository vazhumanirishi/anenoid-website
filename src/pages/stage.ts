/**
 * The product page opens like the home page: the finish's world, its name set huge in extruded letters behind
 * the live 3D fan, and the same wipe when the finish changes (letters flip away, the fan slides off, the new
 * world arrives from the side with contour lines along its edge).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FINISHES, type Finish } from '../data';
import type { FanApi } from '../fan/types';
import { wipeSVG, motionReady } from '../shell/motion';
import { journey } from '../shell/journey';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => innerWidth < 900;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export interface Stage {
  /** Show a finish: with the wipe when the stage is on screen, at once otherwise. Calls onSwap at the switch. */
  go(id: string, dir?: number): void;
  readonly visible: boolean;
}

export function createStage(onSwap: (id: string) => void): Stage | null {
  const stage = $('#stage');
  if (!stage) return null;
  const giant = $('#giant'), giantRef = $('#giantRef'), wipe = $('#wipe');
  const canvas = $<HTMLCanvasElement>('#fan'), fallback = $<HTMLImageElement>('.stage-fallback');
  wipe.innerHTML = wipeSVG();
  let cur = Math.max(0, FINISHES.findIndex((f) => f.id === (new URLSearchParams(location.search).get('finish') || 'midnight')));
  let fan: FanApi | null = null;
  // the page's travelling fan starts here: the stage poses it and slides it, the journey carries it down the page
  const j = journey(FINISHES[cur].id as Finish['id']);
  const slide = j ? j.offset : { x: 0, yaw: 0 };
  let busy = false;
  let visible = true;

  /* the giant word: each letter a stack of layers set back in depth */
  const LAYERS = isPhone() ? 8 : 16;
  function sizeGiant() {
    const rows = $$('.gline', giant);
    if (!rows.length) return;
    stage.style.setProperty('--gs', '100px');
    const w = Math.max(...rows.map((r) => r.getBoundingClientRect().width));
    const H = stage.offsetHeight;
    const byW = (100 * innerWidth * (isPhone() ? 0.92 : 0.8)) / Math.max(1, w);
    const top = parseFloat(getComputedStyle(giant).top) || 0;
    const byH = ((H - top) * (isPhone() ? 0.42 : 0.66)) / (0.84 * rows.length);
    stage.style.setProperty('--gs', `${Math.min(byW, byH)}px`);
    requestAnimationFrame(() => { giantRef.style.top = `${giant.offsetTop + giant.offsetHeight - 4}px`; });
  }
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
        let h = `<span class="f">${c}</span>`;
        for (let i = 1; i <= LAYERS; i++) h += `<span class="b${i === LAYERS ? ' last' : ''}" style="--i:${(i * 16) / LAYERS}" aria-hidden="true">${c}</span>`;
        s.innerHTML = h;
        row.appendChild(s);
      }
      word.appendChild(row);
    }
    giant.replaceChildren(word);
    giantRef.innerHTML = `<span>${lines[lines.length - 1].toUpperCase()}</span>`;
    sizeGiant();
    return $$('.ch', giant);
  }

  /* the words beside the fan, the ruler and the side names */
  const ticks = $('#ticks');
  ticks.insertAdjacentHTML('afterbegin',
    Array.from({ length: 29 }, (_, k) => `<i class="${k % 4 ? '' : 'big'}" style="left:${(k / 28) * 100}%"></i>`).join('') +
    FINISHES.map((_, k) => `<em style="left:${(k / 7) * 100}%">${k + 1}</em>`).join(''));
  function fill(i: number) {
    const f = FINISHES[i], prev = FINISHES[(i + 7) % 8], next = FINISHES[(i + 1) % 8];
    $('#whoSub').innerHTML = `<b>${f.sub[0]}</b>${f.sub[1]}`;
    $('#whoName').textContent = f.name;
    $('#whoLine').textContent = f.line;
    $('#heroTag').textContent = f.word;
    $('#heroAdd').dataset.add = f.id;
    $('#sidePrev').textContent = prev.word;
    $('#sideNext').textContent = next.word;
    $('#sidePrev').setAttribute('aria-label', `Previous finish: ${prev.name}`);
    $('#sideNext').setAttribute('aria-label', `Next finish: ${next.name}`);
    $('#flag').style.left = `${(i / 7) * 100}%`;
    $$('#ticks em').forEach((e, k) => e.classList.toggle('on', k === i));
  }

  function swap(i: number) {
    cur = i;
    fill(i);
    if (j) j.setFinish(FINISHES[i].id as Finish['id'], true); else fan?.setFinish(FINISHES[i].id as Finish['id'], true);
    onSwap(FINISHES[i].id);
  }

  function go(id: string, dir = 0) {
    const i = FINISHES.findIndex((f) => f.id === id);
    if (i < 0 || i === cur || busy) return;
    if (!dir) dir = i > cur ? 1 : -1;
    const f = FINISHES[i];
    if (reduce || !visible) { swap(i); setGiant(f.rows); return; }
    busy = true;
    const W = innerWidth;
    wipe.style.setProperty('--ww', f.w);
    wipe.style.setProperty('--wt', f.t);
    gsap.set(wipe, { scaleX: dir, transformOrigin: '50% 50%', x: dir > 0 ? W * 1.1 : -W * 1.1 - W * 0.35 });
    gsap.timeline({ onComplete: () => { busy = false; } })
      .to($('.word', giant), { '--ry': `${-38 * dir}deg`, '--wx': `${-W * 0.18 * dir}px`, duration: 0.7, ease: 'power2.in' }, 0)
      .to($$('.ch', giant), { rotateY: -70 * dir, opacity: 0, duration: 0.55, ease: 'power2.in', stagger: { each: 0.035, from: dir > 0 ? 'start' : 'end' } }, 0.08)
      .to(giantRef, { opacity: 0, duration: 0.4 }, 0)
      .to(slide, { x: -1.9 * dir, yaw: -50 * dir, duration: 0.75, ease: 'power2.in' }, 0)
      .to(wipe, { x: dir > 0 ? -W * 0.35 : 0, duration: 1.0, ease: 'power3.inOut' }, 0.1) // ends before the swap moves it away
      .call(() => {
        swap(i);
        gsap.set(wipe, { x: W * 2 });
        const chars = setGiant(f.rows);
        gsap.fromTo($('.word', giant), { '--ry': `${38 * dir}deg`, '--wx': `${W * 0.18 * dir}px` }, { '--ry': '0deg', '--wx': '0px', duration: 1.2, ease: 'expo.out' });
        gsap.fromTo(chars, { rotateY: 70 * dir, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: { each: 0.045, from: dir > 0 ? 'start' : 'end' } });
        gsap.to(giantRef, { opacity: 0.16, duration: 0.8, delay: 0.3 });
        gsap.from(['#whoSub', '#whoName', '#whoLine'], { y: 18, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
      }, [], 1.12)
      .set(slide, { x: 1.9 * dir, yaw: 60 * dir }, 1.12)
      .to(slide, { x: 0, yaw: 0, duration: 1.1, ease: 'expo.out' }, 1.14);
  }

  const step = (d: number) => go(FINISHES[(cur + d + 8) % 8].id, d);
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));
  $('#sidePrev').addEventListener('click', () => step(-1));
  $('#sideNext').addEventListener('click', () => step(1));
  ticks.addEventListener('click', (e) => {
    const r = ticks.getBoundingClientRect();
    const i = Math.round(clamp((e.clientX - r.left) / r.width) * 7);
    go(FINISHES[i].id);
  });
  addEventListener('keydown', (e) => {
    if (!visible || scrollY > innerHeight * 0.6 || (e.target as HTMLElement).closest('input,select,textarea,[role="tablist"],.gal')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  /* the live fan, posed as on the home page's first screen, leaning towards the pointer */
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduce) addEventListener('pointermove', (e) => {
    tilt.tx = (e.clientX / innerWidth) * 2 - 1; tilt.ty = (e.clientY / innerHeight) * 2 - 1;
    fan?.pointer(tilt.tx, -tilt.ty);
  }, { passive: true });
  function frame() {
    tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06;
    const w = giant.firstElementChild as HTMLElement | null;
    if (w && !busy) { w.style.setProperty('--ry', `${(tilt.x * 9).toFixed(2)}deg`); w.style.setProperty('--rx', `${(-tilt.y * 5 + 4).toFixed(2)}deg`); }
    const s = j ? null : fan?.state;
    if (s) {
      const ph = isPhone();
      s.x = slide.x; s.y = ph ? 0.1 : -0.1; s.scale = ph ? 1.2 : 1.62; s.pitch = 17; s.yaw = -8 + slide.yaw; s.roll = 0;
      s.spin = 0.3; s.explode = 0; s.light = 0.35; s.r = 1; s.g = 0.78; s.b = 0.52; s.upper = 0; s.day = 1; s.opacity = 1;
    } else if (fallback && !j) {
      fallback.style.transform = `translate(calc(-50% + ${slide.x * 50}vw), -50%)`;
    }
  }
  gsap.ticker.add(frame);
  ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onToggle: (st) => { visible = st.isActive; if (!j) fan?.setActive(st.isActive); } });

  if (j) j.ready.then((f) => { fan = f; stage.classList.add(f ? 'has-fan' : 'no-fan'); });
  else (async () => {
    let ok = false;
    try {
      const c = document.createElement('canvas');
      ok = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { ok = false; }
    if (ok) {
      try {
        const { createFan } = await import('../fan/fan');
        fan = createFan({ canvas, finish: FINISHES[cur].id as Finish['id'], maxDpr: isPhone() ? 1.5 : 2, reduceMotion: reduce });
        stage.classList.add('has-fan');
      } catch (err) { console.warn('3D fan unavailable, showing the still picture.', err); }
    }
    if (!fan) stage.classList.add('no-fan');
  })();

  fill(cur);
  setGiant(FINISHES[cur].rows);
  addEventListener('resize', sizeGiant);
  document.fonts?.ready.then(sizeGiant);

  // the entrance, once the page is uncovered: the letters rise and the fan swings in, as on the home page
  if (!reduce) {
    gsap.set($$('.ch', giant), { opacity: 0 });
    gsap.set(slide, { x: 1.6, yaw: 70 });
    motionReady.then(() => {
      gsap.fromTo($$('.ch', giant), { yPercent: 30, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: 0.06 });
      gsap.from(giantRef, { opacity: 0, duration: 1.4, delay: 0.5 });
      gsap.to(slide, { x: 0, yaw: 0, duration: 1.6, ease: 'expo.out' });
      gsap.from('.pstage .who > *, .pstage .ruler, .pstage .side', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.4 });
    });
  }

  return { go, get visible() { return visible; } };
}
