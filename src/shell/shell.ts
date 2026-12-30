/**
 * Behaviour shared by every page: the header (hide on scroll down), the mobile menu, the bag drawer,
 * add-to-bag buttons, forms with no server of our own, cookie choices, toasts and the footer's logo field.
 */
import { initMotion } from './motion';
import { journey } from './journey';
import { FINISHES } from '../data';
import type { FinishId } from '../fan/types';
import { COMMERCE, COMPANY, FORMS, ANALYTICS } from '../../site.config';
import { bag, finishOf, priceOf, inr, total, live } from './store';
import { SWATCHES } from '../data';

const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The site root relative to this page (the generator writes it on <html>). */
export const root = document.documentElement.dataset.root || './';
export const link = (p: string) => root + p.replace(/^\//, '');

/* ---------------------------------------------------------------- toast */
let toastT = 0;
export function toast(msg: string) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => t.classList.remove('on'), 3200);
}

/* ---------------------------------------------------------------- focus trap for the dialogs */
function trap(panel: HTMLElement, e: KeyboardEvent) {
  if (e.key !== 'Tab') return;
  const f = $$<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', panel).filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------------------------------------------------------------- mobile menu */
function initMenu() {
  const btn = $<HTMLButtonElement>('#menuBtn'), menu = $('#menu');
  if (!btn || !menu) return;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
    document.body.classList.toggle('menu-open', open);
    document.body.classList.toggle('locked', open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('on')); }
    else { menu.classList.remove('on'); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, 450); }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 980 && btn.getAttribute('aria-expanded') === 'true') set(false); });
}

/* ---------------------------------------------------------------- the bag */
const minus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>';

export function lineHTML(id: string, qty: number) {
  const f = finishOf(id);
  const p = priceOf(id);
  return `<li class="line" data-finish="${id}">
    <span class="line-swatch" style="--sw:${SWATCHES[id][0]};--sb:${SWATCHES[id][1]}" aria-hidden="true"></span>
    <div class="line-main"><b>HaloWing 1200</b><span>${f.name}</span>
      <div class="qty" role="group" aria-label="Quantity of ${f.name}">
        <button type="button" data-qty="-1" aria-label="One fewer">${minus}</button><output aria-live="polite">${qty}</output><button type="button" data-qty="1" aria-label="One more"${qty >= COMMERCE.maxQty ? ' disabled' : ''}>${plus}</button>
      </div></div>
    <div class="line-side"><span class="line-price">${p != null ? inr(p * qty) : 'Price on launch'}</span><button type="button" class="line-rm" data-rm>Remove</button></div>
  </li>`;
}
export function summaryHTML() {
  const t = total();
  return `<dl class="sum">
    <div><dt>Subtotal</dt><dd>${t != null ? inr(t) : 'Announced at launch'}</dd></div>
    <div><dt>Delivery</dt><dd>${COMMERCE.delivery ? 'Calculated at checkout' : 'Shared before you pay'}</dd></div>
  </dl>`;
}

function renderBag() {
  const body = $('#bagBody'), foot = $('#bagFoot');
  const n = bag.count();
  const c = $('#bagCount'), b = $('#bagBtn');
  if (c) { c.textContent = String(n); c.classList.toggle('has', n > 0); }
  b?.setAttribute('aria-label', `Your bag, ${n} item${n === 1 ? '' : 's'}`);
  if (!body || !foot) return;
  if (!n) {
    body.innerHTML = `<div class="bag-empty"><p class="bag-empty-h">Your bag is empty.</p><p>Choose a finish for HaloWing 1200 and it will wait for you here.</p><a class="btn" href="${link('/halowing-1200/')}">Choose a finish</a></div>`;
    foot.innerHTML = '';
    return;
  }
  body.innerHTML = `<ul class="lines">${bag.lines().map((l) => lineHTML(l.finish, l.qty)).join('')}</ul>`;
  foot.innerHTML = `${summaryHTML()}
    <a class="btn wide" href="${link('/checkout/')}">${live() ? 'Checkout' : 'Reserve these'}</a>
    <a class="bag-more" href="${link('/bag/')}">View bag</a>
    <p class="bag-note">${live() ? 'Secure payment by our payment partner. Prices include GST.' : 'No payment now. Reserve your finish and we will confirm the price and delivery date before anything is charged.'}</p>`;
}

export function bindLines(scope: ParentNode) {
  scope.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const li = t.closest<HTMLElement>('.line');
    if (!li) return;
    const id = li.dataset.finish!;
    const cur = bag.lines().find((l) => l.finish === id)?.qty ?? 0;
    const q = t.closest<HTMLElement>('[data-qty]');
    if (q) bag.set(id, cur + Number(q.dataset.qty));
    if (t.closest('[data-rm]')) { bag.set(id, 0); toast(`${finishOf(id).name} removed from your bag.`); }
  });
}

let lastFocus: HTMLElement | null = null;
export function openBag() {
  const el = $('#bag');
  if (!el) return;
  lastFocus = document.activeElement as HTMLElement;
  el.hidden = false;
  document.body.classList.add('locked');
  $('#bagBtn')?.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => { el.classList.add('on'); $<HTMLElement>('.bag-head button', el)?.focus(); });
}
function closeBag() {
  const el = $('#bag');
  if (!el || el.hidden) return;
  el.classList.remove('on');
  document.body.classList.remove('locked');
  $('#bagBtn')?.setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!el.classList.contains('on')) el.hidden = true; }, 500);
  lastFocus?.focus();
}
function initBag() {
  renderBag();
  bag.on(renderBag);
  $('#bagBtn')?.addEventListener('click', openBag);
  const el = $('#bag');
  if (!el) return;
  el.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-bag-close]')) closeBag(); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBag(); else trap($('.bag-panel', el)!, e); });
  bindLines($('#bagBody')!);
  // any "add to bag" button on any page: <button data-add="walnut"> or data-add-from="#select"
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-add]');
    if (!b) return;
    const id = b.dataset.add || (document.querySelector<HTMLInputElement>('input[name="finish"]:checked')?.value ?? '');
    if (!id) return;
    const qty = Number(document.querySelector<HTMLOutputElement>('[data-buy-qty]')?.value || 1) || 1;
    bag.add(id, qty);
    toast(`HaloWing 1200 in ${finishOf(id).name} is in your bag.`);
    // on the bag and checkout pages the page itself updates; the drawer would only cover it
    if (!document.body.classList.contains('shop-page')) openBag();
  });
}

/* ---------------------------------------------------------------- forms: Supabase, Web3Forms, or the visitor's mail app */
/** Where each form's rows go in Supabase. Known columns are lifted out; everything else rides in `details`. */
function row(kind: string, fields: Record<string, string>) {
  const { name, email, phone, pincode, reference, items, message, page, form, ...rest } = fields;
  if (kind === 'newsletter') return ['subscribers', { email, page }] as const;
  if (kind === 'reservation') return ['reservations', { reference, items, name, email, phone, pincode, page, details: rest }] as const;
  return ['messages', { kind: form || kind, name, email, phone, message, page, details: rest }] as const;
}
async function toSupabase(kind: string, fields: Record<string, string>) {
  const [table, body] = row(kind, fields);
  const r = await fetch(`${FORMS.supabaseUrl}/rest/v1/${table}`, {
    method: 'POST',
    // a publishable key (sb_publishable_…) goes only in apikey; an older anon key is a JWT and is also sent as the bearer
    headers: { apikey: FORMS.supabaseKey!, ...(FORMS.supabaseKey!.startsWith('eyJ') ? { Authorization: `Bearer ${FORMS.supabaseKey}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(body),
  });
  // a second sign-up with the same email is already on the list: that is a success for the visitor
  if (r.status === 409 && table === 'subscribers') return;
  if (!r.ok) throw new Error('The message could not be sent.');
}
export async function send(subject: string, fields: Record<string, string>, kind = fields.form || 'message'): Promise<'sent' | 'mail'> {
  if (FORMS.supabaseUrl && FORMS.supabaseKey) { await toSupabase(kind, fields); return 'sent'; }
  if (FORMS.web3formsKey) {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: FORMS.web3formsKey, subject, from_name: 'Anenoid website', ...fields }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success === false) throw new Error(j.message || 'The message could not be sent.');
    return 'sent';
  }
  const body = Object.entries(fields).map(([k, v]) => `${k}: ${v || '-'}`).join('\n');
  location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return 'mail';
}

/** Validate required fields; mark each bad one and put its message under it. Returns true when fine. */
export function validate(form: HTMLFormElement): boolean {
  let first: HTMLElement | null = null;
  for (const el of $$<HTMLInputElement>('input, select, textarea', form)) {
    const err = form.querySelector<HTMLElement>(`[data-err="${el.name}"]`);
    let msg = '';
    const v = el.type === 'checkbox' ? (el.checked ? 'y' : '') : el.value.trim();
    if (el.required && !v) msg = el.dataset.req || 'Please fill this in.';
    else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Please check the email address.';
    else if (v && el.name === 'phone' && !/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(v.replace(/\s+/g, ' '))) msg = 'Please give a 10-digit Indian mobile number.';
    else if (v && el.name === 'pincode' && !/^[1-9]\d{5}$/.test(v)) msg = 'A pincode has six digits.';
    el.setAttribute('aria-invalid', String(!!msg));
    if (err) err.textContent = msg;
    if (msg && !first) first = el;
  }
  first?.focus();
  return !first;
}

function initForms() {
  for (const form of $$<HTMLFormElement>('form[data-form]')) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const kind = form.dataset.form!;
      const note = $('[data-note]', form);
      if (kind === 'newsletter') {
        const input = $<HTMLInputElement>('input[type=email]', form)!;
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        input.setAttribute('aria-invalid', String(!ok));
        if (!ok) { if (note) note.textContent = 'Please check the email address.'; input.focus(); return; }
      } else if (!validate(form)) return;
      const fields: Record<string, string> = {};
      new FormData(form).forEach((v, k) => { fields[k] = String(v); });
      const btn = $<HTMLButtonElement>('button[type=submit]', form);
      btn?.setAttribute('disabled', '');
      try {
        const how = await send(form.dataset.subject || `Anenoid website: ${kind}`, { form: kind, page: location.pathname, ...fields });
        if (how === 'sent') {
          form.reset();
          if (form.dataset.done) location.href = link(form.dataset.done);
          else { if (note) note.textContent = form.dataset.thanks || 'Thank you. We have your message.'; toast(form.dataset.thanks || 'Thank you. We have your message.'); }
        } else if (note) note.textContent = 'Your mail app should open with the message filled in. Send it to finish.';
      } catch (err) {
        if (note) note.textContent = `${(err as Error).message} Please try again, or write to ${COMPANY.email}.`;
      } finally { btn?.removeAttribute('disabled'); }
    });
  }
}

/* ---------------------------------------------------------------- cookie choices (analytics only after consent) */
const CK = 'ab-consent';
function loadAnalytics() {
  if (ANALYTICS.plausibleDomain) {
    const s = document.createElement('script');
    s.defer = true; s.src = 'https://plausible.io/js/script.js'; s.dataset.domain = ANALYTICS.plausibleDomain;
    document.head.append(s);
  }
  if (ANALYTICS.ga4) {
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS.ga4}`;
    document.head.append(s);
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
    w.gtag('js', new Date()); w.gtag('config', ANALYTICS.ga4, { anonymize_ip: true });
  }
}
function initCookies() {
  const box = $('#cookie');
  const hasAnalytics = !!(ANALYTICS.plausibleDomain || ANALYTICS.ga4);
  let choice: string | null = null;
  try { choice = localStorage.getItem(CK); } catch { /* ignore */ }
  if (choice === 'all') loadAnalytics();
  const show = () => { if (box) { box.hidden = false; requestAnimationFrame(() => box.classList.add('on')); } };
  // nothing to ask while the site sets no optional cookies; the settings link still works
  if (!choice && hasAnalytics) setTimeout(show, 1200);
  box?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cookie]');
    if (!b) return;
    const v = b.dataset.cookie!;
    try { localStorage.setItem(CK, v); } catch { /* ignore */ }
    box.classList.remove('on');
    setTimeout(() => (box.hidden = true), 400);
    if (v === 'all') loadAnalytics();
    toast(v === 'all' ? 'Thank you. Anonymous visit counting is on.' : 'Only essential storage is used.');
  });
  document.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-cookie-open]')) show(); });
}

/* ---------------------------------------------------------------- footer: logo letters lean to the pointer; magnetic buttons */
function initFooter() {
  const field = $('[data-foot-field]');
  if (reduce) return;
  if (field) {
    const letters = $$<HTMLElement>('.fl', field);
    field.addEventListener('pointermove', (e) => {
      for (const l of letters) {
        const r = l.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        const k = Math.max(0, 1 - Math.abs(dx) * 4.5);
        l.style.setProperty('--ly', `${(-k * r.height * 0.12).toFixed(1)}px`);
        l.style.setProperty('--lr', `${(dx * 40 * k).toFixed(1)}deg`);
        l.style.setProperty('--lx', `${(-dy * 14 * k).toFixed(1)}deg`);
      }
    });
    field.addEventListener('pointerleave', () => letters.forEach((l) => { l.style.removeProperty('--ly'); l.style.removeProperty('--lr'); l.style.removeProperty('--lx'); }));
  }
  for (const b of $$<HTMLElement>('.magnetic')) {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.3).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px)`;
    });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  }
}

/* ---------------------------------------------------------------- reveal: text rises in once, on sub pages */
function initReveal() {
  $$('[data-reveal]').forEach((e) => e.classList.add('in'));
}

/* ---------------------------------------------------------------- accordions keep one answer open at a time per group */
function initAccordions() {
  for (const d of $$<HTMLDetailsElement>('details[data-group]')) {
    d.addEventListener('toggle', () => {
      if (!d.open) return;
      for (const o of $$<HTMLDetailsElement>(`details[data-group="${d.dataset.group}"]`)) if (o !== d) o.open = false;
    });
  }
}

/* ---------------------------------------------------------------- scroll to top for #top links */
function initTop() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href="#top"]');
    if (!a || document.body.classList.contains('home')) return;
    e.preventDefault();
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}

export function initShell() {
  initMotion();
  // the travelling fan, on every page that marks scenes for it (it wears the finish the address asks for)
  if (!document.body.classList.contains('home')) {
    const q = new URLSearchParams(location.search).get('finish');
    journey((FINISHES.some((f) => f.id === q) ? q : 'midnight') as FinishId);
  }
  initMenu();
  initBag();
  initForms();
  initCookies();
  initFooter();
  initReveal();
  initAccordions();
  initTop();
}
