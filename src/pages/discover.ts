/** Browser module of the discover pages (finishes, light, design, the app, compare) and the 404 page. */
import '../styles.css';
import '../shell/shell.css';
import '../shell/content.css';
import './discover.css';
import { initShell } from '../shell/shell';

initShell();

const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];

/* /finishes/: the index marks the finish in view */
(() => {
  const links = $$<HTMLAnchorElement>('.fin-index a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) links.forEach((a) => a.toggleAttribute('aria-current', a.hash === `#${e.target.id}`));
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.fin-row').forEach((s) => io.observe(s));
})();

/* /light/: choose a finish and a ring colour; a tint of that colour glows over the render */
(() => {
  const data = $('#lightData');
  if (!data) return;
  const D = JSON.parse(data.textContent || '{}') as Record<string, { name: string; img: string; lights: [string, string][] }>;
  const pic = $('#glowPic')!, im = $<HTMLImageElement>('#glowImg')!, sw = $('#glowSw')!, sel = $<HTMLSelectElement>('#glowFinish')!;
  const BASE_FAN = 's:.95 pitch:64 yaw:0 spin:.12 light:1 upper:.9 day:.28';
  const pick = (hex: string) => {
    pic.style.setProperty('--tint', hex);
    // the live fan glows in the chosen colour (the journey reads these each frame)
    const n = parseInt(hex.slice(1), 16), c = (v: number) => (v / 255).toFixed(3);
    pic.dataset.fan = `${BASE_FAN} r:${c(n >> 16)} g:${c((n >> 8) & 255)} b:${c(n & 255)}`;
    $$('button', sw).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.hex === hex)));
  };
  const setFinish = (id: string) => {
    const f = D[id];
    pic.dataset.fanFinish = id;
    im.src = f.img;
    im.alt = `The lower ring of HaloWing 1200 in ${f.name}, glowing`;
    sw.innerHTML = f.lights.map(([n, h], i) => `<button type="button" role="radio" aria-checked="${i === 0}" style="--c:${h}" data-hex="${h}"><i aria-hidden="true"></i>${n}</button>`).join('');
    pick(f.lights[0][1]);
  };
  sel.addEventListener('change', () => setFinish(sel.value));
  sw.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-hex]'); if (b) pick(b.dataset.hex!); });
  sw.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const bs = $$<HTMLButtonElement>('button', sw);
    const i = bs.findIndex((b) => b.getAttribute('aria-checked') === 'true');
    const n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length];
    n.focus(); pick(n.dataset.hex!);
  });
})();

/* /compare/: on narrow screens, pick two finishes and see only those two columns */
(() => {
  const table = $<HTMLTableElement>('#cmp'), pickBox = $('#cmpPick');
  if (!table || !pickBox) return;
  const sels = $$<HTMLSelectElement>('select', pickBox);
  const mq = matchMedia('(max-width: 760px)');
  const apply = () => {
    pickBox.hidden = !mq.matches;
    const keep = mq.matches ? sels.map((s) => Number(s.value)) : null;
    for (const row of [...table.rows]) {
      [...row.cells].forEach((c, i) => { if (i > 0) c.hidden = !!keep && !keep.includes(i - 1); });
    }
    table.classList.toggle('two', !!keep);
  };
  sels.forEach((s) => s.addEventListener('change', apply));
  mq.addEventListener('change', apply);
  apply();
})();
