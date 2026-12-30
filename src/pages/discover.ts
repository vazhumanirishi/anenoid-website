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

/* /light/: the app's light controls on a real render: a colour wheel, the 22 named colours, the 12 scenes and
   brightness. A tint of the colour glows over the ring, and a wash of it spreads round, as the upper ring lights a ceiling. */
(() => {
  const data = $('#lightData');
  if (!data) return;
  const D = JSON.parse(data.textContent || '{}') as Record<string, { name: string; img: string }>;
  const pic = $('#glowPic')!, im = $<HTMLImageElement>('#glowImg')!, sel = $<HTMLSelectElement>('#glowFinish')!;
  const sw = $('#glowSw')!, sc = $('#glowScenes')!, wheel = $('#glowWheel')!, knob = $('#wheelKnob')!, now = $('#wheelNow')!;
  const nameEl = $('#glowName')!, bri = $<HTMLInputElement>('#glowBri')!;
  const toHex = (h: number) => { const f = (n: number) => { const k = (n + h / 30) % 12; const c = 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
  const hueOf = (hex: string) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return -1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const placeKnob = (hue: number) => { if (hue < 0) { knob.style.opacity = '0'; return; } knob.style.opacity = '1'; knob.style.transform = `rotate(${hue}deg) translateY(calc(var(--wr) * -1))`; wheel.setAttribute('aria-valuenow', String(Math.round(hue))); };
  const mark = (box: HTMLElement, hex: string | null, name?: string) => $$('button', box).forEach((b) => b.setAttribute('aria-checked', String(!!hex && b.dataset.hex === hex && (!name || b.dataset.name === name))));
  const set = (hex: string, name: string, fx = 'solid', level?: number) => {
    pic.style.setProperty('--tint', hex);
    now.style.background = hex;
    pic.dataset.fx = fx;
    nameEl.textContent = name;
    wheel.setAttribute('aria-valuetext', name);
    placeKnob(hueOf(hex));
    if (level !== undefined) { bri.value = String(level); pic.style.setProperty('--bri', String(level / 100)); }
  };
  // named colours
  sw.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-hex]'); if (!b) return; set(b.dataset.hex!, b.dataset.name!); mark(sw, b.dataset.hex!, b.dataset.name); mark(sc, null); });
  // scenes: colour, brightness and effect together
  sc.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-hex]'); if (!b) return; set(b.dataset.hex!, b.dataset.name!, b.dataset.fx, Math.max(8, Math.round((Number(b.dataset.bri) / 255) * 100))); mark(sc, b.dataset.hex!, b.dataset.name); mark(sw, null); });
  // radio groups: arrow keys move the choice
  for (const box of [sw, sc]) box.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const bs = $$<HTMLButtonElement>('button', box);
    const i = Math.max(0, bs.indexOf(document.activeElement as HTMLButtonElement));
    const n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length];
    n.focus(); n.click();
  });
  // the wheel: drag, click or arrow keys for any hue
  const fromPoint = (x: number, y: number) => { const r = wheel.getBoundingClientRect(); const a = Math.atan2(x - (r.left + r.width / 2), -(y - (r.top + r.height / 2))); const hue = ((a * 180) / Math.PI + 360) % 360; const hex = toHex(hue); set(hex, 'Your colour'); mark(sw, null); mark(sc, null); };
  wheel.addEventListener('pointerdown', (e) => { wheel.setPointerCapture(e.pointerId); fromPoint(e.clientX, e.clientY); });
  wheel.addEventListener('pointermove', (e) => { if (wheel.hasPointerCapture(e.pointerId)) fromPoint(e.clientX, e.clientY); });
  wheel.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const h = (Number(wheel.getAttribute('aria-valuenow')) + (e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 6 : 354)) % 360;
    set(toHex(h), 'Your colour'); mark(sw, null); mark(sc, null);
  });
  bri.addEventListener('input', () => pic.style.setProperty('--bri', String(Number(bri.value) / 100)));
  sel.addEventListener('change', () => { const f = D[sel.value]; im.src = f.img; im.alt = `The lower ring of HaloWing 1200 in ${f.name}, glowing`; });
  set('#ff9329', 'Warm white');
  mark(sw, '#ff9329', 'Warm white');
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

/* /compare/: the finish cards fill with their colour from the point a pointer enters, and drain to where it leaves.
   With no pointer (a phone), the card in the middle of the row is the one that fills. */
(() => {
  const row = $('#fcRow');
  if (!row) return;
  const cards = $$<HTMLAnchorElement>('.fcard', row);
  const at = (c: HTMLElement, e: PointerEvent | null) => {
    if (!e) { c.style.setProperty('--mx', '50%'); c.style.setProperty('--my', '62%'); return; }
    const b = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`);
    c.style.setProperty('--my', `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`);
  };
  for (const c of cards) {
    // the colour must start where the pointer came in: place it with the transition off, then let it grow
    const enter = (e: PointerEvent | null) => {
      const fill = c.querySelector<HTMLElement>('.fcard-fill')!;
      fill.style.transition = 'none';
      at(c, e);
      void fill.offsetWidth;
      fill.style.transition = '';
      c.classList.add('on');
    };
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') enter(e); });
    c.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; at(c, e); c.classList.remove('on'); });
    c.addEventListener('focus', () => enter(null));
    c.addEventListener('blur', () => c.classList.remove('on'));
  }
  // arrows: a page of cards at a time; each greys out at its end
  const [prev, next] = $$<HTMLButtonElement>('.fc-arrow');
  const step = () => (cards[1]?.offsetLeft ?? 0) - (cards[0]?.offsetLeft ?? 0);
  const ends = () => {
    if (!prev || !next) return;
    prev.disabled = row.scrollLeft < 4;
    next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4;
  };
  $$<HTMLButtonElement>('[data-fc]').forEach((b) => b.addEventListener('click', () => {
    row.scrollBy({ left: Number(b.dataset.fc) * step() * Math.max(1, Math.floor(row.clientWidth / step() - 0.2)), behavior: 'smooth' });
  }));
  row.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();
  // touch screens: fill the card nearest the middle of the row
  if (matchMedia('(hover: none)').matches) {
    let t = 0;
    const centre = () => {
      const mid = row.scrollLeft + row.clientWidth / 2;
      let best = cards[0];
      for (const c of cards) if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(best.offsetLeft + best.offsetWidth / 2 - mid)) best = c;
      for (const c of cards) { if (c === best) { at(c, null); c.classList.add('on'); } else c.classList.remove('on'); }
    };
    row.addEventListener('scroll', () => { clearTimeout(t); t = window.setTimeout(centre, 90); }, { passive: true });
    centre();
  }
})();

/* /the-app/: Miro's mark, the dotted globe from the app (thinking-orbs, "searching"): a globe of dots with a
   scan line sweeping it. Lilac at the front fading into the night behind; it turns while it is on screen. */
(() => {
  const cv = $<HTMLCanvasElement>('#miroGlobe');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  import('thinking-orbs/engine').then(({ MODE_FRAMES, resolvePreset }) => {
    const { mode, speed, opts } = resolvePreset('searching', 64);
    const draw = MODE_FRAMES[mode];
    const front = [232, 218, 255], back = [74, 42, 134];
    const ink = (white: number, a: number) => {
      const w = Math.min(1, Math.max(0, white));
      const c = front.map((f, i) => Math.round(back[i] + (f - back[i]) * (1 - w * 0.85)));
      return `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, a * 1.6)})`;
    };
    const paint = (t: number) => {
      const dpr = Math.min(2, devicePixelRatio || 1), size = cv.clientWidth || 440;
      if (cv.width !== Math.round(size * dpr)) { cv.width = cv.height = Math.round(size * dpr); }
      const k = cv.width / 64;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, 64, 64);
      const f = draw(64, t, opts);
      for (const l of f.lines) { ctx.strokeStyle = ink(l.white, l.a ?? 1); ctx.lineWidth = l.w; ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke(); }
      for (const d of f.dots) { ctx.fillStyle = ink(d.white, d.a ?? 1); ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); }
    };
    paint(0.6);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, on = false, last = 0;
    const loop = (now: number) => { if (now - last > 33) { last = now; paint((now / 1000) * speed); } raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
    }).observe(cv);
  });
})();
