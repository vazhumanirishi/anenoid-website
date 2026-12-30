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
import { mountControl } from '../shell/control';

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
thumbs.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.to))));
$$('[data-gal]').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.gal))));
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
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', w?.w ?? '#2f5bd8');
  $('#swName').textContent = f.name;
  $('#swLine').textContent = f.line;
  $('#lightDots').innerHTML = f.lights.map(([n, c]) => `<i style="--c:${c}" title="${n}"></i>`).join('');
  $('#lightNames').textContent = f.lights.map(([n]) => n).join(', ');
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

/* ---------------------------------------------------------------- the section bar highlights where you are */
{
  const links = $$<HTMLAnchorElement>('.anchors a');
  const secs = links.map((a) => document.querySelector(a.getAttribute('href')!)).filter(Boolean) as HTMLElement[];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${en.target.id}`));
    }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => io.observe(s));
  }
}

// the app chapter: the phone's screen follows the step you are reading
mountControl(document.querySelector<HTMLElement>('#app'), reduce);
