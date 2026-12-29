/** /halowing-1200/: the product page. One canonical URL; ?finish=<id> preselects a finish (ProductGroup pattern). */
import { layout, rel, abs, esc, ICON } from '../html';
import type { Built } from '../types';
import { SITE, COMPANY, COMMERCE, SPECS_TBC } from '../../../site.config';
import { FINISHES, lightsFor, SWATCHES } from '../../../src/data';

export const img = (f: string, v: string, sm = false) => `/img/products/halowing-1200-${f}-${v}${sm ? '-sm' : ''}.webp`;
export const VIEWS: { v: string; alt: (n: string) => string; w: number; h: number }[] = [
  { v: 'hero', alt: (n) => `HaloWing 1200 ceiling fan in ${n}, seen from the side`, w: 1600, h: 1200 },
  { v: 'under', alt: (n) => `HaloWing 1200 in ${n} from below, with the lower ring of light on`, w: 1600, h: 1200 },
  { v: 'glow', alt: (n) => `The lower ring of HaloWing 1200 in ${n}, glowing warm white`, w: 1200, h: 1200 },
  { v: 'motor', alt: (n) => `Close-up of the HaloWing 1200 motor body and light ring in ${n}`, w: 1200, h: 1200 },
  { v: 'canopy', alt: (n) => `The ceiling canopy and down rod of HaloWing 1200 in ${n}`, w: 1200, h: 1200 },
];

const TBA = '<span class="tbc">To be announced</span>';
const val = (v: string | number | null | undefined, unit = '') => (v == null ? TBA : esc(`${v}${unit}`));

/** The specification, grouped. Unknown rows say so rather than guess. */
export function specGroups(): [string, [string, string][]][] {
  return [
    ['Size', [['Blade sweep', '1200 mm'], ['Blades', 'Three sculpted blades'], ['Ceiling to lowest point', '414 mm'], ['Down rod', '300 mm'], ['Weight', val(SPECS_TBC.weightKg, ' kg')]]],
    ['Motor and air', [['Motor', 'Brushless DC (BLDC), hidden within the body'], ['Power', val(SPECS_TBC.powerWatts, ' W')], ['Air delivery', val(SPECS_TBC.airDeliveryCmm, ' m³/min')], ['Speed', val(SPECS_TBC.rpm, ' rpm')], ['Supply', val(SPECS_TBC.voltage)], ['BEE star rating', SPECS_TBC.beeStar ? `${SPECS_TBC.beeStar} star` : TBA]]],
    ['Light', [['Lower ring', '36 LEDs: light for the room'], ['Upper ring', '15 LEDs: washes the ceiling'], ['Colours', 'Warm white and three colours chosen for each finish']]],
    ['Control', [['Remote', 'Included'], ['App', 'Anenoid app: coming (speed, light, Good Night, Pet Mode)'], ['Voice', 'Miro, inside the app: coming']]],
    ['Assurance', [['Warranty', SPECS_TBC.warrantyYears ? `${SPECS_TBC.warrantyYears} years` : TBA], ['Motor warranty', SPECS_TBC.motorWarrantyYears ? `${SPECS_TBC.motorWarrantyYears} years` : TBA], ['BIS certification (IS 374)', val(SPECS_TBC.bis)]]],
  ];
}
export const specTable = (groups = specGroups()) => `<table class="spec-t">${groups.map(([g, rows]) => `<tbody><tr class="spec-g"><th colspan="2" scope="colgroup">${g}</th></tr>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody>`).join('')}</table>`;

export const PRODUCT_FAQ: [string, string][] = [
  ['What size is HaloWing 1200?', 'Its three blades sweep 1200 mm, the most common size for Indian bedrooms and living rooms. From the ceiling to its lowest point it measures 414 mm with the 300 mm down rod it comes with.'],
  ['How do the two rings of light work?', 'A lower ring of 36 LEDs lights the room beneath the fan, and an upper ring of 15 LEDs washes the ceiling above it. Warm white comes first, with three further colours chosen to suit each finish.'],
  ['What motor does it use?', 'A brushless DC (BLDC) motor, hidden within the body. BLDC motors generally use much less electricity than older induction motors and run quietly. We will publish the rated power and air delivery before sales open.'],
  ['Does it come with a remote?', 'Yes. Every HaloWing 1200 comes with its own remote. The Anenoid app, with Good Night and Pet Mode, follows soon.'],
  ['What does it cost, and when can I buy it?', 'The price will be announced before sales open. You can reserve your finish now: it costs nothing and commits you to nothing, and we will write to you first with the price and delivery date.'],
  ['Which finish should I choose?', 'Start with your room: Midnight Black and Graphite suit grey and concrete; Chalk White settles into a pale ceiling; Walnut and Espresso warm a timber room. Our finish guide pairs each one with walls and materials.'],
  ['Will it suit my ceiling height?', 'With the 300 mm down rod the fan reaches 414 mm below the ceiling. In a room with a 2.7 to 3 m ceiling that keeps the blades comfortably above head height. Our installation guide covers lower and higher ceilings.'],
  ['Is it certified and star rated?', 'We will publish the BIS licence and the BEE star label on this page before any fan is sold, as Indian rules require.'],
];

function swatch(f: (typeof FINISHES)[number], i: number) {
  return `<label class="sw" style="--sw:${SWATCHES[f.id][0]};--sb:${SWATCHES[f.id][1]}" title="${esc(f.name)}">
    <input type="radio" name="finish" value="${f.id}"${i === 0 ? ' checked' : ''}><span class="sw-dot" aria-hidden="true"></span><span class="sr-only">${esc(f.name)}</span></label>`;
}
const bladeHex: Record<string, string> = Object.fromEntries(Object.entries(SWATCHES).map(([k, v]) => [k, v[0]]));
export const SWATCH = bladeHex;

export function productPages(): Built[] {
  const path = '/halowing-1200/';
  const r = (p: string) => rel(path, p);
  const f0 = FINISHES[0];
  const priced = COMMERCE.mode === 'live' && COMMERCE.price != null;
  const finishesJson = JSON.stringify(FINISHES.map((f) => ({ id: f.id, name: f.name, line: f.line, blades: f.blades, body: f.body, lights: lightsFor(f.id).map((l) => [l.name, l.hex]) })));

  const gallery = `<div class="gal" id="gal" aria-roledescription="gallery" aria-label="Pictures of HaloWing 1200">
      <div class="gal-main">
        ${VIEWS.map((v, i) => `<figure class="gal-slide${i === 0 ? ' on' : ''}" data-view="${v.v}"><img src="${r(img(f0.id, v.v))}" srcset="${r(img(f0.id, v.v, true))} ${v.w / 2}w, ${r(img(f0.id, v.v))} ${v.w}w" sizes="(max-width: 980px) 100vw, 56vw" width="${v.w}" height="${v.h}" alt="${esc(v.alt(f0.name))}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></figure>`).join('')}
        <div class="gal-count" aria-hidden="true"><b id="galN">1</b> / ${VIEWS.length}</div>
        <button class="gal-arrow prev" type="button" data-gal="-1" aria-label="Previous picture">${ICON.arrow}</button>
        <button class="gal-arrow next" type="button" data-gal="1" aria-label="Next picture">${ICON.arrow}</button>
      </div>
      <div class="gal-thumbs" role="tablist" aria-label="Choose a picture">
        ${VIEWS.map((v, i) => `<button type="button" role="tab" class="gal-th${i === 0 ? ' on' : ''}" aria-selected="${i === 0}" data-to="${i}" aria-label="${esc(v.alt(f0.name))}"><img src="${r(img(f0.id, v.v, true))}" alt="" width="${v.w / 2}" height="${v.h / 2}" loading="lazy" decoding="async"></button>`).join('')}
      </div>
      <p class="gal-note">Computer renders of the final design. See a physical sample before you choose.</p>
    </div>`;

  const priceBlock = priced
    ? `<p class="price"><b>${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(COMMERCE.price!)}</b> <span>MRP incl. of all taxes</span></p>`
    : `<p class="price"><b>Price on launch</b> <span>Reserve now: no payment, no commitment.</span></p>`;

  const trust = [
    ['Remote included', 'Every fan ships with its own remote.'],
    ['Brushless DC motor', 'Quiet, efficient, hidden within the body.'],
    [priced ? 'Secure checkout' : 'Free to reserve', priced ? 'Pay by UPI, card or EMI on our payment partner’s page.' : 'Nothing is charged until you confirm the final price.'],
    ['Help when you need it', 'Installation and care guides, and real people behind our inbox.'],
  ];


  const stage = `
<section class="hero pstage" id="stage" aria-label="HaloWing 1200 in eight finishes">
  <div class="hero-bg" aria-hidden="true">
    <div class="wipe" id="wipe"></div>
    <div class="floor"></div>
    <div class="giant-ref" id="giantRef"></div>
    <div class="giant" id="giant"></div>
  </div>
  <canvas class="stage-canvas" id="fan" aria-hidden="true"></canvas>
  <img class="stage-fallback" src="${r('/img/fan-hang.webp')}" alt="" aria-hidden="true">
  <button class="side side-l" id="sidePrev" type="button"></button>
  <button class="side side-r" id="sideNext" type="button"></button>
  <div class="who" aria-live="polite">
    <div class="who-top"><span class="who-sub" id="whoSub"><b>${esc(f0.sub[0])}</b>${esc(f0.sub[1])}</span></div>
    <p class="who-name" id="whoName">${esc(f0.name)}</p>
    <p class="who-line" id="whoLine">${esc(f0.line)}</p>
    <div class="who-act">
      <button class="pill" type="button" id="heroAdd" data-add="${f0.id}"><span class="pill-t">${priced ? 'Add to bag' : 'Reserve this finish'}</span><span class="pill-tag" id="heroTag">${esc(f0.word)}</span></button>
      <a class="round sm" href="#buy" aria-label="Choose your finish and reserve"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a>
    </div>
  </div>
  <div class="ruler">
    <button class="round" id="prev" type="button" aria-label="Previous finish"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
    <div class="ticks" id="ticks" role="group" aria-label="Finish number"><span class="flag" id="flag"></span></div>
    <button class="round" id="next" type="button" aria-label="Next finish"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
  </div>
</section>`;
  const body = `${stage}
<section class="pdp wrap" aria-labelledby="pdpTitle">
  ${gallery}
  <div class="buy" id="buy">
    <p class="eyebrow">Designer ceiling fan · 1200 mm</p>
    <h1 class="buy-h" id="pdpTitle">HaloWing 1200</h1>
    <p class="buy-promise">A BLDC ceiling fan with two rings of soft light, in eight finishes made to be looked at.</p>
    ${priceBlock}
    <fieldset class="sws" aria-describedby="swName">
      <legend><span>Finish</span> <b id="swName">${esc(f0.name)}</b></legend>
      <div class="sw-row">${FINISHES.map(swatch).join('')}</div>
      <p class="sw-line" id="swLine">${esc(f0.line)}</p>
    </fieldset>
    <div class="lights"><span class="small">Light</span><span id="lightDots" class="light-dots">${lightsFor(f0.id).map((l) => `<i style="--c:${l.hex}" title="${esc(l.name)}"></i>`).join('')}</span><span class="small" id="lightNames">${lightsFor(f0.id).map((l) => esc(l.name)).join(', ')}</span></div>
    <div class="buy-row">
      <div class="qty big" role="group" aria-label="Quantity">
        <button type="button" data-step="-1" aria-label="One fewer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button><output data-buy-qty aria-live="polite">1</output><button type="button" data-step="1" aria-label="One more"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg></button>
      </div>
      <button class="btn buy-btn" type="button" data-add="${f0.id}" id="addBtn">${priced ? 'Add to bag' : 'Reserve this finish'}</button>
    </div>
    <form class="pin" id="pin" novalidate>
      <label for="pinIn" class="small">Delivery to</label>
      <div class="pin-row"><input id="pinIn" name="pincode" inputmode="numeric" autocomplete="postal-code" maxlength="6" placeholder="Your pincode" pattern="[1-9][0-9]{5}"><button type="submit" class="btn ghost sm">Check</button></div>
      <p class="pin-out small" id="pinOut" aria-live="polite"></p>
    </form>
    <ul class="trust">${trust.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ul>
    <ul class="quick">
      <li>1200 mm sweep, three sculpted blades</li><li>Brushless DC motor, hidden within the body</li><li>Two rings of light: 36 LEDs below, 15 above</li><li>414 mm ceiling to lowest point, 300 mm down rod</li><li>Remote included · app and voice coming</li>
    </ul>
  </div>
</section>

<nav class="anchors" aria-label="On this page"><div class="wrap"><a href="#overview">Overview</a><a href="#light">Light</a><a href="#design">Design</a><a href="#box">In the box</a><a href="#specs">Specifications</a><a href="#faq">FAQ</a></div></nav>

<section class="sec" id="overview" aria-labelledby="ovH">
  <div class="wrap split">
    <div data-reveal>
      <p class="eyebrow">Overview</p>
      <h2 class="sec-h" id="ovH">Quiet air, <em>soft light,</em> one clean line.</h2>
      <p class="sec-p">HaloWing 1200 turns on a brushless DC motor kept out of sight inside its body, so all you see is form: a slender canopy and rod, three sculpted blades, and two thin rings that glow when the evening comes. Every part shares one finish, chosen from eight, from the ceiling to the blade tips.</p>
      <p class="sec-p"><a class="text-link" href="${r('/design/')}">The design, part by part</a></p>
    </div>
    <figure class="pic" data-reveal><img data-fimg="hero" src="${r(img(f0.id, 'hero', true))}" width="800" height="600" alt="${esc(VIEWS[0].alt(f0.name))}" loading="lazy" decoding="async"></figure>
  </div>
</section>

<section class="sec deep" id="light" aria-labelledby="liH">
  <div class="wrap split">
    <figure class="pic sq" data-reveal><img data-fimg="glow" src="${r(img(f0.id, 'glow', true))}" width="600" height="600" alt="${esc(VIEWS[2].alt(f0.name))}" loading="lazy" decoding="async"></figure>
    <div data-reveal>
      <p class="eyebrow">Two rings of light</p>
      <h2 class="sec-h" id="liH">Light for the room, <em>and for the ceiling.</em></h2>
      <p class="sec-p">A lower ring of 36 LEDs lights the room beneath the blades. An upper ring of 15 LEDs washes the ceiling with a soft glow, so the room feels taller at night. Warm white to unwind, or one of three colours chosen to suit your finish.</p>
      <p class="sec-p"><a class="text-link" href="${r('/light/')}">See the light in every finish</a></p>
    </div>
  </div>
</section>

<section class="sec" id="design" aria-labelledby="deH">
  <div class="wrap">
    <p class="eyebrow" data-reveal>Design</p>
    <h2 class="sec-h" id="deH" data-reveal>Made to be <em>looked at.</em></h2>
    <div class="trio">
      <figure data-reveal><img data-fimg="canopy" src="${r(img(f0.id, 'canopy', true))}" width="600" height="600" alt="${esc(VIEWS[4].alt(f0.name))}" loading="lazy" decoding="async"><figcaption><b>Canopy and rod</b><span>A slim canopy and a 300 mm rod in the body’s finish.</span></figcaption></figure>
      <figure data-reveal><img data-fimg="motor" src="${r(img(f0.id, 'motor', true))}" width="600" height="600" alt="${esc(VIEWS[3].alt(f0.name))}" loading="lazy" decoding="async"><figcaption><b>The body</b><span>The BLDC motor and both rings of light, held in one form.</span></figcaption></figure>
      <figure data-reveal><img data-fimg="under" src="${r(img(f0.id, 'under', true))}" width="800" height="600" alt="${esc(VIEWS[1].alt(f0.name))}" loading="lazy" decoding="async"><figcaption><b>Three blades</b><span>Sculpted and balanced, 1200 mm from tip to tip.</span></figcaption></figure>
    </div>
  </div>
</section>

<section class="sec" id="box" aria-labelledby="boxH">
  <div class="wrap split top">
    <div data-reveal><p class="eyebrow">In the box</p><h2 class="sec-h" id="boxH">Everything to hang it, <em>nothing extra.</em></h2>
      <p class="sec-p">We recommend installation by a qualified electrician. Our <a class="text-link" href="${r('/support/installation/')}">installation guide</a> covers ceiling hooks, heights and safety.</p></div>
    <ul class="box-list" data-reveal>
      <li><b>Fan body</b><span>With the BLDC motor and both rings of light</span></li>
      <li><b>Three blades</b><span>In your chosen finish</span></li>
      <li><b>Down rod</b><span>300 mm</span></li>
      <li><b>Ceiling canopy</b><span>In the body’s finish</span></li>
      <li><b>Remote</b><span>To control speed and light</span></li>
      <li class="box-tbc"><b>Fittings and manual</b><span class="tbc">Full list to be announced</span></li>
    </ul>
  </div>
</section>

<section class="sec deep" id="specs" aria-labelledby="spH">
  <div class="wrap split top">
    <div data-reveal>
      <p class="eyebrow">Specifications</p>
      <h2 class="sec-h" id="spH">The details, <em>in full.</em></h2>
      <p class="sec-p">Figures we have not yet published are marked “to be announced”. We will add them here, with the BEE star label and BIS licence, before sales open.</p>
      <svg class="dims" viewBox="0 0 420 300" role="img" aria-label="Dimensions: 1200 mm blade sweep, 414 mm from the ceiling to the lowest point">
        <line x1="20" y1="22" x2="400" y2="22" class="ceil"/>
        <rect x="190" y="22" width="40" height="12" rx="3"/><rect x="206" y="34" width="8" height="86"/>
        <path d="M184 120h52l-6 34h-40z"/><rect x="186" y="154" width="48" height="10" rx="3" class="ring"/>
        <path d="M60 140c40-6 90-6 126 2l-4 8c-38-4-84-2-122 0z"/><path d="M360 140c-40-6-90-6-126 2l4 8c38-4 84-2 122 0z"/>
        <line x1="60" y1="210" x2="360" y2="210" class="dim"/><line x1="60" y1="200" x2="60" y2="220" class="dim"/><line x1="360" y1="200" x2="360" y2="220" class="dim"/>
        <text x="210" y="236">1200 mm sweep</text>
        <line x1="290" y1="22" x2="290" y2="164" class="dim"/><line x1="282" y1="164" x2="298" y2="164" class="dim"/>
        <text x="300" y="98" class="l">414 mm</text>
        <text x="150" y="80" class="r">300 mm rod</text>
      </svg>
    </div>
    <div data-reveal>${specTable()}</div>
  </div>
</section>

<section class="sec" id="declarations" aria-labelledby="dcH">
  <div class="wrap split top">
    <div><p class="eyebrow">Legal declarations</p><h2 class="sec-h small-h" id="dcH">As printed on the box.</h2></div>
    <table class="spec-t">
      <tbody>
        <tr><th scope="row">Common name</th><td>Ceiling fan (with LED light)</td></tr>
        <tr><th scope="row">Net quantity</th><td>1 N (one fan)</td></tr>
        <tr><th scope="row">MRP</th><td>${COMMERCE.mrp ? `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(COMMERCE.mrp)} (inclusive of all taxes)` : TBA}</td></tr>
        <tr><th scope="row">Manufacturer</th><td>${val(COMPANY.manufacturer)}</td></tr>
        ${COMPANY.packerOrImporter ? `<tr><th scope="row">Packer / importer</th><td>${esc(COMPANY.packerOrImporter)}</td></tr>` : ''}
        <tr><th scope="row">Country of origin</th><td>${val(COMPANY.countryOfOrigin)}</td></tr>
        <tr><th scope="row">Dimensions</th><td>1200 mm sweep; 414 mm ceiling to lowest point</td></tr>
        <tr><th scope="row">Consumer care</th><td>${esc(COMPANY.email)}${COMPANY.phone ? ` · ${esc(COMPANY.phone)}` : ''}</td></tr>
        ${SPECS_TBC.beeLabelImage ? `<tr><th scope="row">BEE label</th><td><img src="${r('/' + SPECS_TBC.beeLabelImage)}" alt="BEE star label for HaloWing 1200" width="240" loading="lazy"></td></tr>` : ''}
      </tbody>
    </table>
  </div>
</section>

<section class="sec" id="app" aria-labelledby="apH">
  <div class="wrap split">
    <div data-reveal><p class="eyebrow">Coming soon</p><h2 class="sec-h" id="apH">Your fan, <em>in your hand.</em></h2>
      <p class="sec-p">The Anenoid app will set speed and light, slow the fan as you fall asleep with Good Night, and keep the air gentle for the ones who stay home with Pet Mode. Miro, its voice, will listen for how you feel.</p>
      <p class="sec-p"><a class="text-link" href="${r('/the-app/')}">A look at the app</a></p></div>
    <div class="phones" data-reveal><img src="${r('/img/app/fan.webp')}" width="368" height="796" alt="The Anenoid app’s fan screen: a speed dial with Breeze, Boost and Auto modes" loading="lazy" decoding="async"><img src="${r('/img/app/light.webp')}" width="368" height="796" alt="The Anenoid app’s light screen: ring brightness and colour scenes" loading="lazy" decoding="async"></div>
  </div>
</section>

<section class="sec" id="faq" aria-labelledby="fqH">
  <div class="wrap split top">
    <div><p class="eyebrow">Questions</p><h2 class="sec-h" id="fqH">Asked <em>and answered.</em></h2><p class="sec-p">More in our <a class="text-link" href="${r('/support/faq/')}">help centre</a>.</p></div>
    <div class="faq">${PRODUCT_FAQ.map(([q, a], i) => `<details data-group="pdp"${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </div>
</section>

<section class="sec" aria-labelledby="moreH">
  <div class="wrap">
    <h2 class="sec-h" id="moreH">Eight finishes. <em>Pick one.</em></h2>
    <div class="cards fin-cards">${FINISHES.map((f) => `<a class="card-l fin-card" href="${r('/halowing-1200/')}?finish=${f.id}" data-pick="${f.id}" style="--cw:${f.w};--cx:${f.x};--ct:${f.t}"><span class="card-media"><img src="${r(img(f.id, 'hero', false).replace('.webp', '-cut.webp'))}" width="800" height="600" alt="HaloWing 1200 in ${esc(f.name)}" loading="lazy" decoding="async"></span><h3>${esc(f.name)}</h3><p>${esc(f.blades)}${f.blades !== f.body ? ` · ${esc(f.body)} body` : ''}</p></a>`).join('')}</div>
    <p class="sec-p"><a class="text-link" href="${r('/finishes/')}">The finish guide</a> · <a class="text-link" href="${r('/compare/')}">Compare finishes</a></p>
  </div>
</section>

<section class="sec support-strip" aria-label="Help with your fan">
  <div class="wrap strip">
    <a href="${r('/support/installation/')}"><b>Installation</b><span>Heights, hooks and safety</span></a>
    <a href="${r('/legal/shipping/')}"><b>Delivery</b><span>Where and when</span></a>
    <a href="${r('/legal/returns/')}"><b>Returns</b><span>If it isn’t right</span></a>
    <a href="${r('/legal/warranty/')}"><b>Warranty</b><span>How we look after you</span></a>
    <a href="${r('/contact/')}"><b>Contact</b><span>Ask us anything</span></a>
  </div>
</section>

<div class="sticky-buy" id="stickyBuy" aria-hidden="true">
  <div class="wrap sb-in">
    <span class="sb-dot" id="sbDot" style="--sw:${bladeHex[f0.id]}"></span>
    <span class="sb-t"><b>HaloWing 1200</b><span id="sbName">${esc(f0.name)}</span></span>
    <span class="sb-p">${priced ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(COMMERCE.price!) : 'Price on launch'}</span>
    <button class="btn sm" type="button" data-add="${f0.id}" id="sbAdd" tabindex="-1">${priced ? 'Add to bag' : 'Reserve'}</button>
  </div>
</div>
<script type="application/json" id="finishData">${finishesJson.replace(/</g, '\\u003c')}</script>`;

  // structured data: the group and its eight variants; offers only once a real price exists
  const offer = (id: string) => {
    const p = COMMERCE.pricePerFinish[id] ?? COMMERCE.price;
    if (COMMERCE.mode !== 'live' || p == null) return {};
    return { offers: { '@type': 'Offer', price: p, priceCurrency: 'INR', availability: 'https://schema.org/PreOrder', url: `${abs(path)}?finish=${id}`, seller: { '@id': abs('/#org') } } };
  };
  const group = {
    '@type': 'ProductGroup', '@id': `${abs(path)}#product`, name: 'Anenoid HaloWing 1200', url: abs(path),
    description: 'A 1200 mm designer ceiling fan with a brushless DC motor, two rings of LED light (36 LEDs below the blades, 15 washing the ceiling), a remote, and eight finishes.',
    brand: { '@type': 'Brand', name: 'Anenoid' }, productGroupID: 'HW1200', variesBy: ['https://schema.org/color'],
    category: 'Ceiling fans', image: FINISHES.map((f) => abs(img(f.id, 'hero'))),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Blade sweep', value: '1200', unitCode: 'MMT' },
      { '@type': 'PropertyValue', name: 'Ceiling to lowest point', value: '414', unitCode: 'MMT' },
      { '@type': 'PropertyValue', name: 'Down rod', value: '300', unitCode: 'MMT' },
      { '@type': 'PropertyValue', name: 'Motor', value: 'Brushless DC (BLDC)' },
      { '@type': 'PropertyValue', name: 'Light', value: 'Two LED rings: 36 LEDs below, 15 above' },
    ],
    hasVariant: FINISHES.map((f) => ({ '@type': 'Product', sku: `HW1200-${f.id.toUpperCase()}`, name: `Anenoid HaloWing 1200, ${f.name}`, color: f.name, url: `${abs(path)}?finish=${f.id}`, image: abs(img(f.id, 'hero')), ...offer(f.id) })),
  };
  const faq = { '@type': 'FAQPage', mainEntity: PRODUCT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };

  return [{
    path, title: 'HaloWing 1200: BLDC ceiling fan with two rings of light', llm: 'Product', lastmod: '2026-12-29',
    description: 'HaloWing 1200 by Anenoid: a 1200 mm BLDC ceiling fan with two rings of LED light, a remote and eight finishes. Reserve your finish today.',
    images: FINISHES.flatMap((f) => VIEWS.map((v) => img(f.id, v.v))),
    markdown: `HaloWing 1200 by Anenoid is a 1200 mm designer ceiling fan.\n\n${specGroups().map(([g, rows]) => `## ${g}\n${rows.map(([k, v]) => `- ${k}: ${v.replace(/<[^>]+>/g, '')}`).join('\n')}`).join('\n\n')}\n\n## Finishes\n${FINISHES.map((f) => `- ${f.name}: ${f.blades} blades, ${f.body} body. ${f.line}`).join('\n')}\n\n## Questions\n${PRODUCT_FAQ.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}`,
    html: layout({
      path, title: 'HaloWing 1200: BLDC ceiling fan with two rings of light',
      description: 'HaloWing 1200 by Anenoid: a 1200 mm BLDC ceiling fan with two rings of LED light, a remote and eight finishes. Reserve your finish today.',
      crumbs: [{ name: 'HaloWing 1200', path }], ogType: 'product', ogImage: `img/og/halowing-1200-${f0.id}.jpg`,
      entry: '/src/pages/product.ts', bodyClass: 'sub pdp-page', schema: [group, faq],
      head: `<link rel="preload" as="image" href="${r(img(f0.id, 'hero'))}" imagesrcset="${r(img(f0.id, 'hero', true))} 800w, ${r(img(f0.id, 'hero'))} 1600w" imagesizes="(max-width: 980px) 100vw, 56vw" fetchpriority="high">`,
      body,
    }),
  }];
}
void SITE;
