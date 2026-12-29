/** The bag: finishes and quantities, kept in this browser only (localStorage). Prices come from site.config. */
import { COMMERCE } from '../../site.config';
import { FINISHES } from '../data';

export interface Line { finish: string; qty: number }
const KEY = 'ab-bag';
type Listener = (lines: Line[]) => void;
const listeners = new Set<Listener>();

function read(): Line[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((l) => FINISHES.some((f) => f.id === l.finish) && l.qty > 0).map((l) => ({ finish: l.finish, qty: Math.min(COMMERCE.maxQty, Math.floor(l.qty)) })) : [];
  } catch { return []; }
}
let lines = read();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* private mode: the bag lives for this page only */ }
  listeners.forEach((f) => f(lines));
}
// another tab changed the bag
addEventListener('storage', (e) => { if (e.key === KEY) { lines = read(); listeners.forEach((f) => f(lines)); } });

export const bag = {
  lines: () => lines,
  count: () => lines.reduce((n, l) => n + l.qty, 0),
  add(finish: string, qty = 1) {
    const l = lines.find((x) => x.finish === finish);
    if (l) l.qty = Math.min(COMMERCE.maxQty, l.qty + qty); else lines.push({ finish, qty: Math.min(COMMERCE.maxQty, qty) });
    save();
  },
  set(finish: string, qty: number) {
    if (qty <= 0) lines = lines.filter((x) => x.finish !== finish);
    else { const l = lines.find((x) => x.finish === finish); if (l) l.qty = Math.min(COMMERCE.maxQty, qty); }
    save();
  },
  clear() { lines = []; save(); },
  on(f: Listener) { listeners.add(f); return () => listeners.delete(f); },
};

export const finishOf = (id: string) => FINISHES.find((f) => f.id === id)!;
/** Price of one fan in this finish, or null when not announced. */
export const priceOf = (id: string): number | null => COMMERCE.pricePerFinish[id] ?? COMMERCE.price;
export const live = () => COMMERCE.mode === 'live' && FINISHES.every((f) => priceOf(f.id) != null);
export const inr = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
export function total(): number | null {
  let t = 0;
  for (const l of lines) { const p = priceOf(l.finish); if (p == null) return null; t += p * l.qty; }
  return t;
}
