/** Bag page, checkout (reservation now; Shopify or Razorpay hand-off once live) and the thank-you page. */
import '../styles.css';
import '../shell/shell.css';
import '../shell/content.css';
import './shop.css';
import { initShell, lineHTML, summaryHTML, bindLines, send, validate, link, toast } from '../shell/shell';
import { bag, finishOf, priceOf, inr, total, live } from '../shell/store';
import { COMMERCE } from '../../site.config';
import { SWATCHES } from '../data';

initShell();
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;

/* ---------------------------------------------------------------- the bag page */
const page = $('#bagPage');
if (page) {
  const render = () => {
    const n = bag.count();
    page.innerHTML = n
      ? `<ul class="lines big">${bag.lines().map((l) => lineHTML(l.finish, l.qty)).join('')}</ul>`
      : `<div class="bag-empty"><p class="bag-empty-h">Your bag is empty.</p><p>Choose a finish for HaloWing 1200 and it will wait for you here.</p><a class="btn" href="${link('/halowing-1200/')}">Choose a finish</a></div>`;
    const s = $('#bagSummary')!;
    s.innerHTML = n ? `${summaryHTML()}<a class="btn wide" href="${link('/checkout/')}">${live() ? 'Checkout' : 'Reserve these'}</a>` : '';
    s.hidden = !n;
  };
  bindLines(page);
  render();
  bag.on(render);
}

/* ---------------------------------------------------------------- checkout */
const form = $<HTMLFormElement>('#coForm');
if (form) {
  let had = bag.count();
  const renderSide = () => {
    const n = bag.count();
    // picked from the empty bag: open the form from its top, not where the finish was clicked
    if (!had && n) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    had = n;
    $('#coEmpty')!.hidden = n > 0;
    form.hidden = n === 0;
    $('#coLines')!.innerHTML = bag.lines().map((l) => {
      const f = finishOf(l.finish); const p = priceOf(l.finish);
      return `<li class="line ro"><span class="line-swatch" style="--sw:${SWATCHES[l.finish][0]};--sb:${SWATCHES[l.finish][1]}" aria-hidden="true"></span><div class="line-main"><b>HaloWing 1200</b><span>${f.name} · ${l.qty}</span></div><div class="line-side"><span class="line-price">${p != null ? inr(p * l.qty) : ''}</span></div></li>`;
    }).join('');
    $('#coSum')!.innerHTML = summaryHTML();
    // the first fan in the bag, in its finish, on the app's fill of its colour
    const first = bag.lines()[0];
    const hero = $('#coHero');
    if (hero && first) {
      const f = finishOf(first.finish);
      hero.style.setProperty('--fw', f.w); hero.style.setProperty('--fg', f.g);
      hero.innerHTML = `<img src="${link(`/img/cut/${first.finish}.webp`)}" width="832" height="461" alt="">`;
    }
    document.querySelector<HTMLElement>('.shop-side')!.hidden = n === 0;
  };
  renderSide();
  bag.on(renderSide);
  try { const pin = localStorage.getItem('ab-pin'); if (pin) (form.elements.namedItem('pincode') as HTMLInputElement).value = pin; } catch { /* ignore */ }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!bag.count() || !validate(form)) return;
    const fd = new FormData(form);
    const fields: Record<string, string> = {};
    fd.forEach((v, k) => (fields[k] = String(v)));
    const items = bag.lines().map((l) => `${finishOf(l.finish).name} × ${l.qty}`).join('; ');
    const ref = `AB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const btn = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
    const note = form.querySelector<HTMLElement>('[data-note]')!;
    btn.disabled = true;
    try {
      if (live()) {
        // tell us who is buying (so nothing is lost if the payment page is closed), then hand over to the payment partner
        await send(`HaloWing 1200 checkout started ${ref}`, { reference: ref, items, total: String(total() ?? ''), page: location.pathname, ...fields }, 'reservation').catch(() => 'skip');
        await handOff(ref, fields);
        return;
      }
      const how = await send(`HaloWing 1200 reservation ${ref}`, { reference: ref, items, page: location.pathname, ...fields }, 'reservation');
      sessionStorage.setItem('ab-ref', ref);
      if (how === 'sent') { bag.clear(); location.href = link('/order/thank-you/'); }
      else note.textContent = 'Your mail app should open with your reservation filled in. Send it to finish, and we will confirm by email.';
    } catch (err) {
      note.textContent = `${(err as Error).message} Please try again in a moment.`;
      toast('That didn’t go through. Please try again.');
    } finally { btn.disabled = false; }
  });
}

/** Pay with the configured provider. Shopify: build a cart through the Storefront API, then open its hosted checkout. */
async function handOff(ref: string, fields: Record<string, string>) {
  const lines = bag.lines();
  if (COMMERCE.provider === 'shopify' && COMMERCE.shopify.storeDomain) {
    const s = COMMERCE.shopify;
    const ids = lines.map((l) => s.variantIds[l.finish]);
    if (ids.some((x) => !x)) throw new Error('This finish is not on sale online yet.');
    if (s.storefrontToken) {
      const q = `mutation c($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`;
      const input = {
        lines: lines.map((l) => ({ merchandiseId: `gid://shopify/ProductVariant/${s.variantIds[l.finish]}`, quantity: l.qty })),
        attributes: [{ key: 'Reference', value: ref }],
        buyerIdentity: { email: fields.email, phone: fields.phone ? `+91${fields.phone.replace(/\D/g, '').slice(-10)}` : undefined, countryCode: 'IN' },
      };
      const res = await fetch(`https://${s.storeDomain}/api/${s.apiVersion}/graphql.json`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': s.storefrontToken },
        body: JSON.stringify({ query: q, variables: { input } }),
      });
      const j = await res.json();
      const url = j?.data?.cartCreate?.cart?.checkoutUrl;
      if (url) { location.href = url; return; }
      console.warn('Shopify cart failed, using a cart link instead.', j?.data?.cartCreate?.userErrors);
    }
    // no token, or the API refused: Shopify's cart permalink works too
    location.href = `https://${s.storeDomain}/cart/${lines.map((l) => `${s.variantIds[l.finish]}:${l.qty}`).join(',')}?attributes[Reference]=${encodeURIComponent(ref)}`;
    return;
  }
  if (COMMERCE.provider === 'razorpay-page' && COMMERCE.razorpay.paymentPageUrl) {
    location.href = COMMERCE.razorpay.paymentPageUrl;
    return;
  }
  throw new Error('Online payment is not switched on yet.');
}

/* ---------------------------------------------------------------- thank-you */
const thanks = $('#thanksLine');
if (thanks) {
  const ref = sessionStorage.getItem('ab-ref');
  if (ref) thanks.insertAdjacentHTML('afterbegin', `Your reference is <b>${ref}</b>. `);
}
