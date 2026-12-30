/** The bag, checkout and the order / reservation confirmation. Kept out of search. */
import { layout, rel } from '../html';
import type { Built } from '../types';
import { COMMERCE, COMPANY } from '../../../site.config';
import { FINISHES } from '../../../src/data';

export function shopPages(): Built[] {
  const live = COMMERCE.mode === 'live' && COMMERCE.price != null;
  const pages: Built[] = [];

  {
    const path = '/bag/';
    const r = (p: string) => rel(path, p);
    pages.push({
      path, index: false, title: 'Your bag', description: 'The HaloWing 1200 finishes you have chosen.',
      html: layout({
        path, title: 'Your bag', description: 'The HaloWing 1200 finishes you have chosen.', noindex: true, entry: '/src/pages/shop.ts', bodyClass: 'sub shop-page',
        crumbs: [{ name: 'Your bag', path }],
        body: `<section class="wrap shop">
  <div class="shop-main"><h1 class="page-h shop-h">Your <em>bag.</em></h1><div id="bagPage" data-bag-page></div></div>
  <aside class="shop-side" aria-label="Summary"><div class="shop-card" id="bagSummary"></div>
    <ul class="shop-assure"><li>${live ? 'Secure payment on our payment partner’s page' : 'Free to reserve: nothing is charged now'}</li><li>Remote included with every fan</li><li><a href="${r('/legal/shipping/')}">Delivery</a> · <a href="${r('/legal/returns/')}">Returns</a> · <a href="${r('/legal/warranty/')}">Warranty</a></li></ul>
  </aside>
</section>`,
      }),
    });
  }

  {
    const path = '/checkout/';
    const r = (p: string) => rel(path, p);
    const form = `<form class="co-form" id="coForm" data-subject="HaloWing 1200 reservation" novalidate>
      <fieldset><legend class="co-k">Your details</legend><div class="fields">
        <label class="field"><span>Full name</span><input name="name" autocomplete="name" required data-req="Please tell us your name."><em class="err" data-err="name"></em></label>
        <label class="field"><span>Mobile</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required data-req="We need a number to confirm delivery."><em class="err" data-err="phone"></em></label>
        <label class="field full"><span>Email</span><input name="email" type="email" autocomplete="email" required data-req="We'll send your confirmation here."><em class="err" data-err="email"></em></label>
      </div></fieldset>
      <fieldset><legend class="co-k">Where it will hang</legend><div class="fields">
        <label class="field"><span>Pincode</span><input name="pincode" inputmode="numeric" maxlength="6" autocomplete="postal-code" required data-req="Your pincode helps us plan delivery."><em class="err" data-err="pincode"></em></label>
        <label class="field"><span>City</span><input name="city" autocomplete="address-level2" required data-req="Which city?"><em class="err" data-err="city"></em></label>
        <label class="field full"><span>Address <i class="opt">(optional for now)</i></span><input name="address" autocomplete="street-address"></label>
        <label class="field full"><span>Anything we should know <i class="opt">(optional)</i></span><textarea name="notes" rows="3" placeholder="Ceiling height, false ceiling, a date you need it by…"></textarea></label>
      </div></fieldset>
      <div class="co-consent">
        <label class="check"><input type="checkbox" name="consent" value="yes" required data-req="Please agree so we can contact you about your reservation."><span>I agree that Anenoid may use these details to manage my reservation, as set out in the <a href="${r('/legal/privacy/')}">privacy notice</a>. <em class="err" data-err="consent"></em></span></label>
        <label class="check"><input type="checkbox" name="letters" value="yes"><span>Send me occasional letters about launches and new finishes. (Optional; unsubscribe any time.)</span></label>
      </div>
      <button class="btn wide co-btn" type="submit">${live ? 'Continue to secure payment' : 'Reserve my HaloWing'}</button>
      <p class="form-note" data-note>${live ? `You will finish paying on our payment partner’s secure page. Prices include GST.` : `No payment is taken. We will write to you with the price and delivery date, and you decide then. By reserving you accept our <a href="${r('/legal/terms/')}">terms</a>.`}</p>
    </form>`;
    pages.push({
      path, index: false, title: live ? 'Checkout' : 'Reserve your HaloWing 1200', description: 'Reserve or buy HaloWing 1200.',
      html: layout({
        path, title: live ? 'Checkout' : 'Reserve your HaloWing 1200', description: 'Reserve or buy HaloWing 1200.', noindex: true, entry: '/src/pages/shop.ts', bodyClass: 'sub shop-page',
        crumbs: [{ name: 'Your bag', path: '/bag/' }, { name: live ? 'Checkout' : 'Reserve', path }],
        body: `<section class="wrap shop">
  <div class="shop-main">
    <h1 class="page-h shop-h">${live ? 'Checkout.' : 'Reserve <em>your finish.</em>'}</h1>
    <p class="page-lede">${live ? 'Confirm your details, then pay securely.' : 'Tell us where your fan will hang. Reserving is free and commits you to nothing: when sales open, you will be first to hear the price and delivery date, and first in line.'}</p>
    <div id="coEmpty" hidden class="bag-empty co-empty"><p class="bag-empty-h">Your bag is empty. <em>Pick a finish to reserve.</em></p>
      <ul class="co-pick">${FINISHES.map((f) => `<li><button type="button" class="co-fin" data-add="${f.id}" style="--fw:${f.w};--fg:${f.g}"><span class="co-fin-pic"><img src="${r(`/img/cut/${f.id}.webp`)}" width="832" height="461" alt="" loading="lazy" decoding="async"></span><b>${f.name}</b><i>Reserve this finish</i></button></li>`).join('')}</ul>
      <a class="text-link" href="${r('/compare/')}">Compare the finishes side by side</a></div>
    ${form}
  </div>
  <aside class="shop-side" aria-label="Your order"><div class="shop-card co-card"><figure class="co-hero" id="coHero" aria-hidden="true"></figure><h2 class="co-k">Your ${live ? 'order' : 'reservation'}</h2><ul class="lines ro" id="coLines"></ul><div id="coSum"></div><a class="bag-more" href="${r('/bag/')}">Edit bag</a></div>
    ${live ? '' : `<ol class="co-next" aria-label="What happens next"><li><b>We confirm by email</b><span>A note with your reference, straight away.</span></li><li><b>Price and delivery date</b><span>When sales open, we write with both.</span></li><li><b>You decide</b><span>Nothing is charged unless you go ahead.</span></li></ol>`}
    <p class="small co-help">Questions first? <a href="${r('/contact/')}">Write to us</a> or read the <a href="${r('/support/faq/')}">FAQ</a>.</p>
  </aside>
</section>`,
      }),
    });
  }

  {
    const path = '/order/thank-you/';
    const r = (p: string) => rel(path, p);
    pages.push({
      path, index: false, title: 'Thank you', description: 'Your HaloWing 1200 reservation is in.',
      html: layout({
        path, title: 'Thank you', description: 'Your HaloWing 1200 reservation is in.', noindex: true, entry: '/src/pages/shop.ts', bodyClass: 'sub shop-page',
        body: `<section class="wrap thanks">
  <h1 class="page-h">Thank you. <em>It’s yours to wait for.</em></h1>
  <p class="page-lede" id="thanksLine">We have your ${live ? 'order' : 'reservation'}. A confirmation is on its way to your inbox; if it hasn’t arrived in a few minutes, please check your spam folder or write to <a class="text-link" href="mailto:${COMPANY.email}">${COMPANY.email}</a>.</p>
  <ol class="next">
    <li><b>Now</b><span>${live ? 'Your payment is confirmed by our payment partner.' : 'Your finish is reserved. Nothing has been charged.'}</span></li>
    <li><b>Before sales open</b><span>${live ? 'We prepare your fan and book delivery.' : 'We write to you with the price and the delivery date. You decide then.'}</span></li>
    <li><b>On the day</b><span>Your HaloWing arrives. Our <a class="text-link" href="${r('/support/installation/')}">installation guide</a> will help your electrician.</span></li>
  </ol>
  <div class="thanks-acts"><a class="btn" href="${r('/journal/')}">Read the journal</a><a class="btn ghost" href="${r('/')}">Back to home</a></div>
</section>`,
      }),
    });
  }
  return pages;
}
