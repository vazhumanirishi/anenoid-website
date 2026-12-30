/** The product page: finish swatches drive every picture, the URL and the buy buttons; gallery; quantity; pincode; sticky bar. */
import '../styles.css';
import '../shell/shell.css';
import '../shell/content.css';
import './product.css';
import { initShell, link, reduce } from '../shell/shell';
import { COMMERCE } from '../../site.config';
import { FINISHES } from '../data';
import { createStage } from './stage';
import { mountFinRow } from '../shell/finrow';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountControl, tintScreens } from '../shell/control';

initShell();

interface F { id: string; name: string; line: string; blades: string; body: string; lights: [string, string][] }
const DATA: F[] = JSON.parse(document.getElementById('finishData')!.textContent!);
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const BLADE: Record<string, string> = { midnight: '#1c1c1f', chalk: '#ece9e2', walnut: '#7a4a2a', espresso: '#3f2619', olive: '#4c5230', champagne: '#d8c3a0', graphite: '#4a4d52', ink: '#1f2b4a' };
const src = (f: string, v: string, sm = false) => link(`/img/products/halowing-1200-${f}-${v}${sm ? '-sm' : ''}.webp`);

/* ---------------------------------------------------------------- gallery */
const slides = $$<HTMLElement>('.gal-slide');
const thumbs = $$<HTMLButtonElement>('.gal-th');
let at = 0;
function show(i: number) {
  at = (i + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle('on', k === at));
  thumbs.forEach((t, k) => { t.classList.toggle('on', k === at); t.setAttribute('aria-selected', String(k === at)); });
  $('#galN').textContent = String(at + 1);
}
// with the 3D fan in the frame, the thumbnails turn it to each view; scrolling the buy column turns it too
const galMain = $('.gal-main');
let heldAt = 0;
const pickView = (i: number) => {
  show(i);
  if (document.body.classList.contains('jfan-on')) { galMain.dataset.fanAt = String(at); heldAt = scrollY; }
};
const viewItems = $$<HTMLElement>('.views li');
const markView = (i: number) => viewItems.forEach((li, k) => li.classList.toggle('is-on', k === i));
markView(0);
galMain.addEventListener('fanview', (e) => { const v = (e as CustomEvent<number>).detail; markView(v); if (galMain.dataset.fanAt === undefined) show(v); });
viewItems.forEach((li, k) => li.addEventListener('click', () => { pickView(k); markView(k); }));
addEventListener('scroll', () => { if (galMain.dataset.fanAt !== undefined && Math.abs(scrollY - heldAt) > 80) delete galMain.dataset.fanAt; }, { passive: true });
thumbs.forEach((t) => t.addEventListener('click', () => pickView(Number(t.dataset.to))));
$$('[data-gal]').forEach((b) => b.addEventListener('click', () => pickView(at + Number(b.dataset.gal))));
$('#gal').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
// swipe on touch screens
{
  let x0 = 0;
  const m = $('.gal-main');
  m.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  m.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1)); });
}

/* ---------------------------------------------------------------- finish */
function setFinish(id: string, push = true) {
  const f = DATA.find((d) => d.id === id) ?? DATA[0];
  const radio = $<HTMLInputElement>(`input[name="finish"][value="${f.id}"]`);
  if (radio) radio.checked = true;
  // the page takes on the finish's own colour world, as the home page does
  const w = FINISHES.find((x) => x.id === f.id);
  if (w) for (const k of ['w', 't', 'x', 'd', 'p', 'a', 'g'] as const) document.body.style.setProperty(`--${k}`, w[k]);
  // the app's screens wear the page's colour too
  if (w) tintScreens(w.a);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', w?.w ?? '#2f5bd8');
  $('#swName').textContent = f.name;
  $('#swLine').textContent = f.line;
  $('#lightDots').innerHTML = f.lights.map(([n, c]) => `<i style="--c:${c}" title="${n}"></i>`).join('');
  $('#lightNames').textContent = `Suggested: ${f.lights.map(([n]) => n).join(', ')}`;
  $('#sbName').textContent = f.name;
  $('#sbDot').style.setProperty('--sw', BLADE[f.id]);
  $$<HTMLElement>('[data-add]').forEach((b) => (b.dataset.add = f.id));
  // the pictures: big slides, thumbnails and the section images
  for (const s of slides) {
    const v = s.dataset.view!;
    const im = $<HTMLImageElement>('img', s);
    const alt = im.alt.replace(/in [^,]+?(,| seen| from| with|$)/, `in ${f.name}$1`);
    im.srcset = `${src(f.id, v, true)} ${im.width / 2}w, ${src(f.id, v)} ${im.width}w`;
    im.src = src(f.id, v);
    im.alt = alt;
  }
  thumbs.forEach((t, k) => { $<HTMLImageElement>('img', t).src = src(f.id, slides[k].dataset.view!, true); });
  $$<HTMLImageElement>('img[data-fimg]').forEach((im) => { im.src = src(f.id, im.dataset.fimg!, true); });
  if (push) {
    const u = new URL(location.href);
    u.searchParams.set('finish', f.id);
    history.replaceState(null, '', u);
  }
}
const stage = createStage((id) => setFinish(id));
const pick = (id: string) => (stage ? stage.go(id) : setFinish(id));
$$<HTMLInputElement>('input[name="finish"]').forEach((r) => r.addEventListener('change', () => pick(r.value)));
$$<HTMLAnchorElement>('[data-pick]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  setTimeout(() => pick(a.dataset.pick!), reduce ? 0 : 700);
}));
{
  const row = $<HTMLElement>('#row');
  if (row) mountFinRow(row, $('#rowPrev'), $('#rowNext'), row.dataset.base ?? '', (i) => {
    // as on the home page: the stage takes the finish, and the page returns to it
    pick(FINISHES[i].id);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}
{
  const q = new URLSearchParams(location.search).get('finish');
  if (q && DATA.some((d) => d.id === q)) setFinish(q, false);
}

/* ---------------------------------------------------------------- quantity */
const qOut = $<HTMLOutputElement>('[data-buy-qty]');
$$<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => {
  const n = Math.min(COMMERCE.maxQty, Math.max(1, Number(qOut.value) + Number(b.dataset.step)));
  qOut.value = String(n);
  qOut.textContent = String(n);
}));

/* ---------------------------------------------------------------- pincode */
{
  const form = $<HTMLFormElement>('#pin'), input = $<HTMLInputElement>('#pinIn'), out = $('#pinOut');
  try { input.value = localStorage.getItem('ab-pin') || ''; } catch { /* ignore */ }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!/^[1-9]\d{5}$/.test(v)) { input.setAttribute('aria-invalid', 'true'); out.textContent = 'A pincode has six digits.'; input.focus(); return; }
    input.setAttribute('aria-invalid', 'false');
    try { localStorage.setItem('ab-pin', v); } catch { /* ignore */ }
    const served = !COMMERCE.servedPincodePrefixes.length || COMMERCE.servedPincodePrefixes.some((p) => v.startsWith(p));
    if (!COMMERCE.delivery) out.textContent = `Thank you. We are setting up delivery now and will confirm the date for ${v} when sales open.`;
    else if (!served) out.textContent = `We don't deliver to ${v} yet. Reserve your finish and we'll tell you as soon as we do.`;
    else {
      const metro = /^(11|40|56|60|70|50|41|38)/.test(v);
      out.textContent = `Delivers to ${v} in ${metro ? COMMERCE.delivery.metro : COMMERCE.delivery.rest}.`;
    }
  });
}

/* ---------------------------------------------------------------- sticky buy bar: when the buy box leaves the screen */
{
  const bar = $('#stickyBuy'), btn = $('#addBtn');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      const on = !en.isIntersecting && en.boundingClientRect.top < 0;
      bar.classList.toggle('on', on);
      bar.setAttribute('aria-hidden', String(!on));
      $('#sbAdd').tabIndex = on ? 0 : -1;
    }).observe(btn);
  }
}

// the app chapter: the phone's screen follows the step you are reading
mountControl(document.querySelector<HTMLElement>('#app'), reduce);

// In the box: the words and part labels float on a layer above the travelling fan (the page's main column
// sits below the fan's canvas), shown while the scene is pinned, as the home page floats its words
{
  const box = document.querySelector<HTMLElement>('#box');
  if (box) {
    const layer = document.createElement('div');
    layer.className = 'pin-float lux';
    box.querySelectorAll('.labels-svg, .labels, .inside-text').forEach((n) => layer.appendChild(n));
    document.body.appendChild(layer);
    ScrollTrigger.create({ trigger: box, start: 'top 30%', end: 'bottom 70%', toggleClass: { targets: layer, className: 'is-on' } });
  }
}
// the app's screens wear the page's colour from the first paint
{
  const f0 = FINISHES.find((x) => x.id === (new URLSearchParams(location.search).get('finish') ?? 'midnight')) ?? FINISHES[0];
  tintScreens(f0.a);
}

// runways: a section holds still while its scene plays (the gallery turns, the room lights up), then the page moves on.
// it sits centred under the nav when it fits the screen, else pinned by its bottom edge so its controls stay in view
{
  const runs = [...document.querySelectorAll<HTMLElement>('[data-runway]')];
  const fit = () => runs.forEach((run) => {
    const sec = run.firstElementChild as HTMLElement | null;
    if (!sec) return;
    const nav = 76, h = sec.offsetHeight, vh = innerHeight;
    run.style.setProperty('--stick', `${h <= vh - nav ? nav + (vh - nav - h) / 2 : vh - h}px`);
  });
  fit();
  addEventListener('resize', fit);
  new ResizeObserver(fit).observe(document.body);
}
