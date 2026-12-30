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
];

const TBA = '<span class="tbc">To be announced</span>';
const val = (v: string | number | null | undefined, unit = '') => (v == null ? TBA : esc(`${v}${unit}`));

/** The specification, grouped. Unknown rows say so rather than guess. */
export function specGroups(): [string, [string, string][]][] {
  return [
    ['Size', [['Blade sweep', '1200 mm'], ['Blades', 'Three sculpted blades'], ['Ceiling to lowest point', '414 mm'], ['Down rod', '300 mm'], ['Weight', val(SPECS_TBC.weightKg, ' kg')]]],
    ['Motor and air', [['Motor', 'Brushless DC (BLDC), hidden within the body'], ['Power', val(SPECS_TBC.powerWatts, ' W')], ['Air delivery', val(SPECS_TBC.airDeliveryCmm, ' m³/min')], ['Speed', val(SPECS_TBC.rpm, ' rpm')], ['Supply', val(SPECS_TBC.voltage)], ['BEE star rating', SPECS_TBC.beeStar ? `${SPECS_TBC.beeStar} star` : TBA]]],
    ['Light', [['Lower ring', '36 LEDs: light for the room'], ['Upper ring', '15 LEDs: washes the ceiling'], ['Colour', 'Any colour: a colour wheel, 22 named shades and your saved favourites'], ['Scenes and effects', '12 scenes, from Candlelight to Northern lights, and 18 effects']]],
    ['Control', [['Remote', 'Included'], ['App', 'Anenoid app: coming (speed, light, Good Night, Pet Mode)'], ['Voice', 'Miro, inside the app: coming']]],
    ['Assurance', [['Warranty', SPECS_TBC.warrantyYears ? `${SPECS_TBC.warrantyYears} years` : TBA], ['Motor warranty', SPECS_TBC.motorWarrantyYears ? `${SPECS_TBC.motorWarrantyYears} years` : TBA], ['BIS certification (IS 374)', val(SPECS_TBC.bis)]]],
  ];
}
export const specTable = (groups = specGroups()) => `<table class="spec-t">${groups.map(([g, rows]) => `<tbody><tr class="spec-g"><th colspan="2" scope="colgroup">${g}</th></tr>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody>`).join('')}</table>`;

/** The details as cards, as a marketplace lays out product information: the specification and what the
 *  law asks to be printed on the box, with nothing said twice. */
export function specCards(): string {
  const g = Object.fromEntries(specGroups());
  const money = COMMERCE.mrp ? `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(COMMERCE.mrp)} (inclusive of all taxes)` : TBA;
  const cards: [string, [string, string][]][] = [
    ['Size', g['Size']],
    ['Motor and air', g['Motor and air']],
    ['Light and control', [...g['Light'], ...g['Control']]],
    ['On the box', [['Common name', 'Ceiling fan (with LED light)'], ['Net quantity', '1 N (one fan)'], ['MRP', money], ['Manufacturer', val(COMPANY.manufacturer)],
      ...(COMPANY.packerOrImporter ? [['Packer / importer', esc(COMPANY.packerOrImporter)] as [string, string]] : []), ['Country of origin', val(COMPANY.countryOfOrigin)], ['Consumer care', esc(COMPANY.email) + (COMPANY.phone ? ` · ${esc(COMPANY.phone)}` : '')]]],
    ['Warranty and certification', g['Assurance']],
  ];
  return cards.map(([t, rows]) => `<article class="spec-card" data-reveal><h3>${t}</h3><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></article>`).join('');
}

export const PRODUCT_FAQ: [string, string][] = [
  ['What size is HaloWing 1200?', 'Its three blades sweep 1200 mm, the most common size for Indian bedrooms and living rooms. From the ceiling to its lowest point it measures 414 mm with the 300 mm down rod it comes with.'],
  ['How do the two rings of light work?', 'A lower ring of 36 LEDs lights the room beneath the fan, and an upper ring of 15 LEDs washes the ceiling above it. The light can be any colour: warm white to unwind, cool white to read, or a colour from the app, which also holds 12 scenes and 18 effects.'],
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
      <div class="gal-main" data-fan="spin:0 light:0" data-fan-range=".pdp" data-fan-seq-range=".views" data-fan-clip data-fan-seq="pitch:12 yaw:22 light:0 upper:0 day:1 | pitch:34 yaw:12 light:0 upper:0 day:.85 | s:.92 pitch:84 yaw:30 light:0 upper:0 day:.8 | s:.95 pitch:3 yaw:-28 light:0 upper:0 day:.9">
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
    // reserving is already explained beside the price; a priced shop adds how payment works
    ...(priced ? [['Secure checkout', 'Pay by UPI, card or EMI on our payment partner’s page.']] : []),
    ['Help when you need it', 'Installation and care guides, and real people behind our inbox.'],
  ];


  const stage = `
<section class="hero pstage" id="stage" aria-label="HaloWing 1200 in eight finishes" data-fan="pitch:17 yaw:-8 spin:.3 light:0" data-fan-pose="x:0 y:-.1 s:1.62" data-fan-pose-m="x:0 y:.1 s:1.2">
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
    <h1 class="buy-h" id="pdpTitle">HaloWing 1200</h1>
    <p class="buy-promise">A BLDC ceiling fan with two rings of soft light, in eight finishes.</p>
    ${priceBlock}
    <fieldset class="sws" aria-describedby="swName">
      <legend><span>Finish</span> <b id="swName">${esc(f0.name)}</b></legend>
      <div class="sw-row">${FINISHES.map(swatch).join('')}</div>
      <p class="sw-line" id="swLine">${esc(f0.line)}</p>
      <p class="sw-more"><a class="text-link" href="#finishes">See the other seven finishes</a></p>
    </fieldset>
    <div class="lights"><span class="small">Light · any colour</span><span id="lightDots" class="light-dots">${lightsFor(f0.id).map((l) => `<i style="--c:${l.hex}" title="${esc(l.name)}"></i>`).join('')}</span><span class="small" id="lightNames">Suggested: ${lightsFor(f0.id).map((l) => esc(l.name)).join(', ')}</span></div>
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
    <!-- the four views: as each passes, the fan in the gallery (which stays in view) turns to it -->
    <ol class="views" aria-label="Ways to look at it">
      <li data-view-i="0"><b>From the side</b><span>The canopy, the 300 mm rod and three sculpted blades, in one finish.</span></li>
      <li data-view-i="1"><b>From the sofa</b><span>Look up and the lower ring is lit beneath the blades.</span></li>
      <li data-view-i="2"><b>Straight up</b><span>Both rings on: light for the room below, a glow on the ceiling above.</span></li>
      <li data-view-i="3"><b>Up close</b><span>The body that keeps the brushless motor out of sight.</span></li>
    </ol>
  </div>
</section>



<section class="sec" id="overview" aria-labelledby="ovH">
  <div class="wrap split">
    <div data-reveal>
      <h2 class="sec-h" id="ovH">Quiet air, <em>soft light,</em> one clean line.</h2>
      <p class="sec-p">HaloWing 1200 turns on a brushless DC motor kept out of sight inside its body, so all you see is form: a slender canopy and rod, three sculpted blades, and two thin rings that glow when the evening comes.</p>
      <p class="sec-p"><a class="text-link" href="${r('/design/')}">The design, part by part</a></p>
    </div>
    <figure class="pic" data-reveal data-fan="pitch:22 yaw:30 spin:.22 light:0 upper:0" data-fan-clip><img data-fimg="hero" src="${r(img(f0.id, 'hero', true))}" width="800" height="600" alt="${esc(VIEWS[0].alt(f0.name))}" loading="lazy" decoding="async"></figure>
  </div>
</section>

<div class="runway deep-run" data-runway>
<section class="sec deep" id="light" aria-labelledby="liH">
  <div class="wrap split room-split">
    <!-- a real living room at dusk; the fan hangs from its ceiling and, as you scroll, both rings come on:
         the upper ring washes the ceiling, the lower ring pools on the room (the lit photo fades in with the fan's light) -->
    <figure class="room" data-lit>
      <img class="room-eve" src="${r('/img/room/living-eve-sm.webp')}" srcset="${r('/img/room/living-eve-sm.webp')} 960w, ${r('/img/room/living-eve.webp')} 1920w" sizes="(max-width: 900px) 100vw, 58vw" width="1920" height="1281" alt="A living room at dusk with HaloWing 1200 on the ceiling, its lights off" loading="eager" decoding="async">
      <img class="room-lit" src="${r('/img/room/living-lit-sm.webp')}" srcset="${r('/img/room/living-lit-sm.webp')} 960w, ${r('/img/room/living-lit.webp')} 1920w" sizes="(max-width: 900px) 100vw, 58vw" width="1920" height="1281" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <span class="room-fan" data-fan-range=".runway" data-fan-clip=".room" data-fan="pitch:6 yaw:20 spin:.3 light:0 upper:0 day:.35" data-fan-seq="light:0 upper:0 | light:1 upper:1 | light:1 upper:1"></span>
    </figure>
    <div data-reveal>
      <h2 class="sec-h" id="liH">Light for the room, <em>and for the ceiling.</em></h2>
      <p class="sec-p">A lower ring of 36 LEDs lights the room beneath the blades. An upper ring of 15 LEDs washes the ceiling with a soft glow, so the room feels taller at night. The light can be warm white, cool white or any colour you pick in the app, which also has 12 scenes and 18 effects.</p>
      <p class="sec-p"><a class="text-link" href="${r('/light/')}">See the light in every finish</a></p>
    </div>
  </div>
</section>
</div>

<!-- In the box: the fan glides down from the light and comes apart as you scroll, each part named -->
<section class="inside lux pinside" id="box" aria-labelledby="boxH" data-fan="pitch:10 yaw:25 spin:0 light:.45 upper:.35 day:.8" data-fan-pose="x:-.36 y:-.02 s:1.05" data-fan-pose-m="x:-.38 y:.16 s:1.25" data-fan-explode>
  <div class="inside-pin" data-fan-pin>
    <svg class="labels-svg" data-labels-svg data-of="box" aria-hidden="true"></svg>
    <ul class="labels" data-labels data-of="box" aria-hidden="true">
      <li data-k="canopy"><b>Ceiling canopy</b><span>Fixes the fan to the ceiling</span></li>
      <li data-k="upper"><b>Upper ring</b><span>Washes the ceiling with light</span></li>
      <li data-k="rod"><b>Down rod</b><span>Keeps the blades clear of the ceiling</span></li>
      <li data-k="motor"><b>Brushless motor</b><span>Hidden within the body</span></li>
      <li data-k="blade"><b>Three blades</b><span>Sculpted and balanced</span></li>
      <li data-k="lower"><b>Lower ring</b><span>Lights the room</span></li>
    </ul>
    <div class="inside-text lux-head">
      <h2 class="lux-h" id="boxH">Everything to hang it, <em>nothing extra.</em></h2>
      <p class="lux-p">Each part arrives in your finish, with the remote that runs speed and light. Fittings and a manual complete the box; we will list them in full before sales open.</p>
      <p class="lux-p"><a class="text-link" href="${r('/support/installation/')}">Installation guide</a></p>
    </div>
  </div>
</section>

<!-- The app: as on the home page, a pinned phone whose screen follows the step you are reading -->
<section class="control lux pcontrol" id="app" aria-labelledby="apH">
  <div class="control-pin wrap">
    <div class="control-text lux-head">
      <h2 class="lux-h" id="apH">Your fan, <em>in your hand.</em></h2>
      <ol class="control-steps" id="controlSteps">
        <li class="is-on"><b>Speed</b><span>From a whisper to a full breeze, with Summer and Winter modes.</span></li>
        <li><b>Light</b><span>Any colour, with 12 scenes and 18 effects, from Candlelight to Northern lights.</span></li>
        <li><b>Good Night</b><span>Eases the fan down as you fall asleep.</span></li>
        <li><b>Pet Mode</b><span>A gentle top speed, and a warning if the room runs hot.</span></li>
      </ol>
      <p class="soon">The remote comes in the box; the app follows soon. <a class="text-link" href="${r('/the-app/')}">A look at the app</a></p>
    </div>
    <div class="phone" aria-label="Screens from the Anenoid app">
      <div class="phone-screen">
        <img class="scr is-on" src="${r('/img/app/fan.webp')}" alt="The app’s fan screen: a speed dial set to 3, with Breeze, Boost and Auto modes" width="780" height="1688" loading="lazy">
        <img class="scr" src="${r('/img/app/light.webp')}" alt="The app’s light screen: the ring at 72% warm white, with scenes" width="780" height="1688" loading="lazy">
        <img class="scr" src="${r('/img/app/goodnight.webp')}" alt="The app’s Good Night screen: the fan slowing from speed 3 to 1 overnight" width="780" height="1688" loading="lazy">
        <img class="scr" src="${r('/img/app/pet.webp')}" alt="The app’s Pet Mode screen: a gentle top speed and a heat warning" width="780" height="1688" loading="lazy">
      </div>
    </div>
  </div>
</section>

<!-- The details: the specification and the box declarations in one place, each fact once -->
<section class="sec" id="specs" aria-labelledby="spH">
  <div class="wrap">
    <div class="spec-head" data-reveal>
      <h2 class="sec-h" id="spH">The details, <em>in full.</em></h2>
      <p class="sec-p">Figures we have not yet published are marked “to be announced”. We will add them, with the BEE star label and BIS licence, before sales open.</p>
    </div>
    <div class="spec-cards">${specCards()}</div>
  </div>
</section>

<!-- Eight finishes. Pick one: the home page's row, built and wired by src/shell/finrow.ts -->
<section class="finishes lux" id="finishes" aria-labelledby="moreH">
  <div class="wrap fin-head">
    <h2 class="lux-h" id="moreH">Eight finishes. <em>Pick one.</em></h2>
    <div class="fin-arrows">
      <button class="round lite" id="rowPrev" type="button" aria-label="Scroll finishes left"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
      <button class="round lite" id="rowNext" type="button" aria-label="Scroll finishes right"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </div>
  </div>
  <div class="row" id="row" data-base="${r('/')}"></div>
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

  return [{
    path, title: 'HaloWing 1200: BLDC ceiling fan with two rings of light', llm: 'Product', lastmod: '2026-12-29',
    description: 'HaloWing 1200 by Anenoid: a 1200 mm BLDC ceiling fan with two rings of LED light, a remote and eight finishes. Reserve your finish today.',
    images: FINISHES.flatMap((f) => VIEWS.map((v) => img(f.id, v.v))),
    markdown: `HaloWing 1200 by Anenoid is a 1200 mm designer ceiling fan.\n\n${specGroups().map(([g, rows]) => `## ${g}\n${rows.map(([k, v]) => `- ${k}: ${v.replace(/<[^>]+>/g, '')}`).join('\n')}`).join('\n\n')}\n\n## Finishes\n${FINISHES.map((f) => `- ${f.name}: ${f.blades} blades, ${f.body} body. ${f.line}`).join('\n')}\n\n## Questions\n${PRODUCT_FAQ.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}`,
    html: layout({
      path, title: 'HaloWing 1200: BLDC ceiling fan with two rings of light',
      description: 'HaloWing 1200 by Anenoid: a 1200 mm BLDC ceiling fan with two rings of LED light, a remote and eight finishes. Reserve your finish today.',
      crumbs: [{ name: 'HaloWing 1200', path }], ogType: 'product', ogImage: `img/og/halowing-1200-${f0.id}.jpg`,
      entry: '/src/pages/product.ts', credits: 'Living room photograph: Shixart1985, CC BY 2.0, via Wikimedia Commons; lit and graded for this page.', bodyClass: 'sub pdp-page', schema: [group],
      head: `<link rel="preload" as="image" href="${r(img(f0.id, 'hero'))}" imagesrcset="${r(img(f0.id, 'hero', true))} 800w, ${r(img(f0.id, 'hero'))} 1600w" imagesizes="(max-width: 980px) 100vw, 56vw" fetchpriority="high">`,
      body,
    }),
  }];
}
void SITE;
