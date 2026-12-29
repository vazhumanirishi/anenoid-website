/**
 * "Eight finishes. Pick one.": the home page's row of finish cards, shared so every page that shows it
 * looks and behaves the same. Each card has its own contour-line wind map; on hover the finish's colour
 * floods in from where the pointer enters and drains out where it leaves, the numeral takes the colour and
 * the fan lifts and tilts. The arrows step the row one card at a time.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FINISHES } from '../data';

gsap.registerPlugin(ScrollTrigger);
const pad2 = (n: number) => String(n).padStart(2, '0');

function lines(seed: number) {
  let d = '';
  const a = 10 + (seed % 4) * 6, ph = seed * 1.7, n = 14 + (seed % 3) * 3, gap = 330 / n;
  for (let k = 0; k < n; k++) {
    const y = 6 + k * gap, w = Math.sin(ph + k * 0.45) * a;
    d += `<path d="M-10 ${y.toFixed(1)} C 70 ${(y - w).toFixed(1)}, 130 ${(y + w * 1.2).toFixed(1)}, 190 ${(y + w * 0.2).toFixed(1)} S 290 ${(y - w * 0.9).toFixed(1)}, 320 ${(y + w * 0.4).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="${k % 4 ? 0.8 : 1.5}" vector-effect="non-scaling-stroke"/>`;
  }
  return `<svg viewBox="0 0 300 330" preserveAspectRatio="none">${d}</svg>`;
}

/**
 * Fill `row` with the cards and wire them. `base` is the path to the site root ('' on the home page,
 * '../' one level down). `onPick` gets the finish's index.
 */
export function mountFinRow(row: HTMLElement, prev: HTMLElement | null, next: HTMLElement | null, base: string, onPick: (i: number) => void) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  row.innerHTML = FINISHES.map((f, i) => `
    <button class="card" type="button" data-i="${i}" style="--cw:${f.w};--ct:${f.g};--cx:${f.x};--spin:${9 + i * 1.3}s;--tilt:${(i % 2 ? -1 : 1) * (2 + (i % 3))}deg" aria-label="Show ${f.name}">
      <span class="card-clip"><span class="card-fill"></span><span class="card-lines">${lines(i + 1)}</span><span class="card-num" aria-hidden="true">${i + 1}</span></span>
      <img src="${base}img/cut/${f.id}.webp" alt="" loading="lazy" width="832" height="461">
      <span class="card-txt"><span><b>${f.word}</b><span>${f.sub[0]}</span></span><i>${pad2(i + 1)}</i></span>
    </button>`).join('');
  const cards = [...row.querySelectorAll<HTMLButtonElement>('.card')];
  cards.forEach((c) => {
    const at = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
      c.style.setProperty('--s', String((Math.hypot(r.width, r.height) * 2.3) / 40));
    };
    c.addEventListener('pointerenter', at);
    c.addEventListener('pointerleave', at);
    c.addEventListener('click', () => onPick(+c.dataset.i!));
  });
  const step = () => cards[0].offsetWidth + 16;
  prev?.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => row.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  if (!reduce) gsap.from(cards, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: row, start: 'top 85%' } });
}
