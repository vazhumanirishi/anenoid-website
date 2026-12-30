/** Discover: /finishes/, /light/, /design/, /the-app/, /compare/. */
import { layout, rel, abs, esc } from '../html';
import type { Built } from '../types';
import { FINISHES, lightsFor } from '../../../src/data';
import { img, SWATCH } from './product';

const ENTRY = '/src/pages/discover.ts';
/** The light choices exactly as the Anenoid app offers them (AirBlades-web mobile/src/core/protocol/catalog.ts). */
const APP_COLOURS: [string, string][] = [
  ['Warm white', '#ff9329'], ['Soft white', '#ffc58f'], ['Daylight', '#ffffff'], ['Cool white', '#c8dcff'], ['Red', '#ff0000'], ['Coral', '#ff4d3a'],
  ['Orange', '#ff6a00'], ['Amber', '#ffa000'], ['Yellow', '#ffd000'], ['Lime', '#a8ff00'], ['Green', '#00ff40'], ['Mint', '#00ffa0'],
  ['Turquoise', '#00ffd0'], ['Cyan', '#00d8ff'], ['Sky', '#0098ff'], ['Blue', '#0070ff'], ['Indigo', '#3a00ff'], ['Violet', '#7a00ff'],
  ['Purple', '#b000ff'], ['Magenta', '#ff00e0'], ['Pink', '#ff00a0'], ['Rose', '#ff2a6a'],
];
/** The app's 12 scenes: name, colour, brightness (0-255) and the effect it plays. */
const APP_SCENES: [string, string, number, string][] = [
  ['Warm white', '#ff9329', 220, 'solid'], ['Cool white', '#c8dcff', 230, 'solid'], ['Night light', '#ff5a14', 25, 'solid'], ['Candlelight', '#ff6e14', 150, 'candle'],
  ['Relax', '#285aff', 160, 'breathe'], ['Northern lights', '#3cffaa', 170, 'aurora'], ['Ocean calm', '#00aaff', 170, 'ocean'], ['Lava lounge', '#ff3c00', 190, 'lava'],
  ['Cozy fire', '#ff5000', 200, 'fire'], ['Party', '#ff00ff', 255, 'rainbow'], ['Disco', '#ff00a0', 255, 'confetti'], ['Romance', '#ff1450', 140, 'heartbeat'],
];
const UPDATED = '2026-12-29';
const finishUrl = (id: string) => `/halowing-1200/?finish=${id}`;
const dots = (id: string) => lightsFor(id).map((l) => `<li><i style="--c:${l.hex}" aria-hidden="true"></i>${esc(l.name)}</li>`).join('');
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** The number on a compare card: whichever of the finish's two tints stands out more on its own colour. */
const strong = (f: (typeof FINISHES)[number]) => (contrast(f.g, f.w) >= contrast(f.t, f.w) ? f.g : f.t);
const two = (f: (typeof FINISHES)[number]) => (f.blades !== f.body ? `${esc(f.blades)} blades · ${esc(f.body)} body` : `${esc(f.blades)} throughout`);
const faqHtml = (items: [string, string][], group: string) =>
  `<div class="faq">${items.map(([q, a], i) => `<details data-group="${group}"${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('')}</div>`;
const faqLd = (items: [string, string][]) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const webPage = (path: string, name: string, description: string) => ({ '@type': 'WebPage', '@id': abs(path), url: abs(path), name, description, inLanguage: 'en-IN', dateModified: UPDATED, isPartOf: { '@type': 'WebSite', name: 'Anenoid', url: abs('/') } });

/* ------------------------------------------------------------------ /finishes/ */
function finishes(): Built {
  const path = '/finishes/';
  const r = (p: string) => rel(path, p);
  const title = 'Eight finishes for HaloWing 1200, and the rooms they suit';
  const description = 'HaloWing 1200 comes in eight finishes, each one colour or pairing from canopy to blade tip. See every finish, the light colours that suit it and the rooms it suits.';
  const index = `<nav class="fin-index" aria-label="The eight finishes"><div class="wrap fin-index-in">${FINISHES.map((f) => `<a href="#${f.id}" style="--sw:${SWATCH[f.id]};--sd:${f.d}" title="${esc(f.name)}"><span class="fi-dot" aria-hidden="true"></span><span class="fi-n">${esc(f.word)}</span></a>`).join('')}</div></nav>`;
  const rows = FINISHES.map((f, i) => `
  <section class="fin-row world${i % 2 ? ' flip' : ''}" id="${f.id}" aria-labelledby="fin-${f.id}" style="--w:${f.w};--t:${f.t};--x:${f.x};--d:${f.d};--p:${f.p};--a:${f.a};--g:${f.g};--fw:${f.w};--fd:${f.d};--fg:${f.g}">
    <div class="wrap fin-row-in">
      <figure class="fin-pic" data-reveal data-fan="pitch:16 yaw:${i % 2 ? 14 : -14} spin:.26 light:.3" data-fan-finish="${f.id}">
        <img src="${r(img(f.id, 'hero'))}" srcset="${r(img(f.id, 'hero', true))} 800w, ${r(img(f.id, 'hero'))} 1600w" sizes="(max-width: 980px) 100vw, 58vw" width="1600" height="1200" alt="HaloWing 1200 ceiling fan in ${esc(f.name)}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>
        <span class="fin-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      </figure>
      <div class="fin-txt" data-reveal>
        <h2 class="sec-h" id="fin-${f.id}">${esc(f.name)}</h2>
        <p class="fin-line">${esc(f.line)}</p>
        <p class="sec-p">${esc(f.desc)}</p>
        <dl class="fin-dl">
          <div><dt>Finish</dt><dd>${two(f)}</dd></div>
          <div><dt>Goes with</dt><dd>${esc(f.goes)}</dd></div>
          <div><dt>Suggested light</dt><dd><ul class="ldots">${dots(f.id)}</ul></dd></div>
        </dl>
        <div class="fin-acts">
          <button class="btn" type="button" data-add="${f.id}">Reserve in ${esc(f.name)}</button>
          <a class="text-link" href="${r(finishUrl(f.id))}">See it on the product page</a>
        </div>
      </div>
    </div>
  </section>`).join('');
  const body = `
<header class="page-head wrap">
  <h1 class="page-h">Eight finishes. <em>Pick one.</em></h1>
  <p class="page-lede">HaloWing 1200 comes in eight finishes. Each runs as one colour, or one pairing of two, from the ceiling canopy to the tip of every blade, with three light colours we suggest for it. The light itself can be any colour.</p>
</header>
${index}
<div class="fin-rows">${rows}</div>
<section class="sec">
  <div class="wrap split">
    <div><h2 class="sec-h">Still <em>deciding?</em></h2><p class="sec-p">Set two finishes side by side, or read our guide to choosing a finish for your walls, floors and furniture.</p></div>
    <div class="cta-row"><a class="btn" href="${r('/compare/')}">Compare finishes</a><a class="btn ghost" href="${r('/journal/choosing-a-fan-finish/')}">Read the finish guide</a></div>
  </div>
</section>`;
  const list = { '@type': 'ItemList', name: 'HaloWing 1200 finishes', numberOfItems: FINISHES.length, itemListElement: FINISHES.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: `HaloWing 1200, ${f.name}`, url: abs(finishUrl(f.id)), image: abs(img(f.id, 'hero')) })) };
  return {
    path, title, description, llm: 'Discover', lastmod: UPDATED, images: FINISHES.map((f) => img(f.id, 'hero')),
    markdown: `# ${title}\n\n${FINISHES.map((f) => `## ${f.name}\n${f.line} ${f.desc}\n- Blades: ${f.blades}\n- Body: ${f.body}\n- Goes with: ${f.goes}\n- Light colours: ${lightsFor(f.id).map((l) => l.name).join(', ')}`).join('\n\n')}`,
    html: layout({ path, title, description, body, crumbs: [{ name: 'Finishes', path }], entry: ENTRY, schema: [webPage(path, title, description), list], ogImage: 'img/og/halowing-1200-walnut.jpg' }),
  };
}

/* ------------------------------------------------------------------ /light/ */
function light(): Built {
  const path = '/light/';
  const r = (p: string) => rel(path, p);
  const title = 'Two rings of light: how HaloWing 1200 lights a room';
  const description = 'HaloWing 1200 has two LED rings: 36 LEDs below the blades light the room, 15 above wash the ceiling. Any colour, with 12 scenes and 18 effects in the app.';
  const f0 = FINISHES[0];
  const lights0 = lightsFor(f0.id);
  const body = `
<header class="page-head wrap">
  <h1 class="page-h">Two rings of <em>soft light.</em></h1>
  <p class="page-lede">HaloWing 1200 carries two rings of LEDs. The lower ring, 36 LEDs, lights the room beneath the blades; the upper ring, 15 LEDs, washes the ceiling above, so the room feels taller at night. The light can be any colour: pick one on a colour wheel or from 22 named shades, or play one of 12 scenes and 18 effects in the app. Below are a few colours that suit each finish.</p>
</header>
<section class="glow-stage" aria-labelledby="tryH">
  <div class="wrap split">
    <figure class="glow-pic" id="glowPic" style="--tint:${lights0[0].hex};--bri:.86">
      <img id="glowImg" src="${r(img(f0.id, 'glow'))}" width="1200" height="1200" alt="The lower ring of HaloWing 1200 in ${esc(f0.name)}, glowing" fetchpriority="high">
      <span class="glow-tint" aria-hidden="true"></span>
    </figure>
    <div class="glow-side">
      <h2 class="sec-h" id="tryH">Any colour <em>you like.</em></h2>
      <p class="sec-p">The same choices as the app: turn the wheel, tap one of its 22 named colours, or play a scene. The colour on screen is a guide; real light looks softer.</p>
      <div class="glow-ctl">
        <div class="glow-row">
          <div class="wheel" id="glowWheel" role="slider" tabindex="0" aria-label="Colour wheel" aria-valuemin="0" aria-valuemax="359" aria-valuenow="30" aria-valuetext="Warm white"><span class="wheel-knob" id="wheelKnob"></span><span class="wheel-now" id="wheelNow" aria-hidden="true"></span></div>
          <div class="glow-meta">
            <p class="glow-name" id="glowName" aria-live="polite">${esc(lights0[0].name)}</p>
            <label class="bri"><span>Brightness</span><input id="glowBri" type="range" min="5" max="100" value="86" aria-label="Brightness"></label>
            <label class="field glow-fin"><span>Finish</span><select id="glowFinish">${FINISHES.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select></label>
          </div>
        </div>
        <div>
          <p class="glow-k">22 named colours</p>
          <div class="glow-dots" id="glowSw" role="radiogroup" aria-label="Named colours">${APP_COLOURS.map(([n, h], i) => `<button type="button" role="radio" aria-checked="${i === 0}" aria-label="${esc(n)}" title="${esc(n)}" style="--c:${h}" data-hex="${h}" data-name="${esc(n)}"></button>`).join('')}</div>
        </div>
        <div>
          <p class="glow-k">12 scenes</p>
          <div class="glow-scenes" id="glowScenes" role="radiogroup" aria-label="Scenes">${APP_SCENES.map(([n, h, bri, fx]) => `<button type="button" role="radio" aria-checked="false" style="--c:${h}" data-hex="${h}" data-bri="${bri}" data-fx="${fx}" data-name="${esc(n)}"><i aria-hidden="true"></i>${esc(n)}</button>`).join('')}</div>
        </div>
      </div>
      <script type="application/json" id="lightData">${JSON.stringify(Object.fromEntries(FINISHES.map((f) => [f.id, { name: f.name, img: r(img(f.id, 'glow')) }]))).replace(/</g, '\\u003c')}</script>
    </div>
  </div>
</section>
<section class="sec deep rings-duo" aria-labelledby="ringsH">
  <div class="wrap">
    <h2 class="sec-h" id="ringsH">Above and <em>below.</em></h2>
    <p class="sec-p">Both rings take colour. The upper one washes the ceiling, the lower one lights the room, and in a flow the colours travel slowly round the ring.</p>
    <div class="duo">
      <figure><img src="${r('/img/hd/rgb-ceiling.webp')}" srcset="${r('/img/hd/rgb-ceiling-sm.webp')} 800w, ${r('/img/hd/rgb-ceiling.webp')} 1600w" sizes="(max-width: 760px) 92vw, 46vw" width="1600" height="900" alt="HaloWing 1200 in Midnight Black at night, its upper ring washing the ceiling in blue and violet" loading="lazy" decoding="async"></figure>
      <figure><img src="${r('/img/hd/rgb-below.webp')}" srcset="${r('/img/hd/rgb-below-sm.webp')} 800w, ${r('/img/hd/rgb-below.webp')} 1600w" sizes="(max-width: 760px) 92vw, 46vw" width="1600" height="900" alt="HaloWing 1200 seen from below, its lower ring glowing in a flow of colours" loading="lazy" decoding="async"></figure>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="facts" data-reveal>
      <div><b>36<small> LEDs</small></b><span>The lower ring: light for the room</span></div>
      <div><b>15<small> LEDs</small></b><span>The upper ring: a wash across the ceiling</span></div>
      <div><b>22<small> named colours</small></b><span>Plus a full colour wheel, 12 scenes and 18 effects</span></div>
    </div>
  </div>
</section>
<section class="sec" aria-labelledby="allH">
  <div class="wrap">
    <h2 class="sec-h" id="allH">The same light, <em>eight moods.</em></h2>
    <ul class="glow-grid">${FINISHES.map((f) => `<li data-reveal><a href="${r(finishUrl(f.id))}"><img src="${r(img(f.id, 'glow', true))}" width="600" height="600" alt="HaloWing 1200 in ${esc(f.name)}, lower ring glowing" loading="lazy" decoding="async"><b>${esc(f.name)}</b><ul class="ldots">${dots(f.id)}</ul></a></li>`).join('')}</ul>
  </div>
</section>
<section class="sec">
  <div class="wrap split">
    <div><h2 class="sec-h">Choosing a fan <em>with a light.</em></h2><p class="sec-p">What makes a light you will enjoy at night: where it falls, how warm it is, and how it sits with your lamps.</p></div>
    <div class="cta-row"><a class="btn" href="${r('/journal/ceiling-fan-with-light-guide/')}">Read the guide</a><a class="btn ghost" href="${r('/halowing-1200/')}">Reserve HaloWing 1200</a></div>
  </div>
</section>`;
  return {
    path, title, description, llm: 'Discover', lastmod: UPDATED, images: FINISHES.map((f) => img(f.id, 'glow')),
    markdown: `# ${title}\n\nHaloWing 1200 has two rings of LEDs: a lower ring of 36 LEDs that lights the room, and an upper ring of 15 LEDs that washes the ceiling. The light can be any colour, with 12 scenes and 18 effects in the app. Colours we suggest for each finish:\n\n${FINISHES.map((f) => `- ${f.name}: ${lightsFor(f.id).map((l) => l.name).join(', ')}`).join('\n')}`,
    html: layout({ path, title, description, body, crumbs: [{ name: 'Light', path }], entry: ENTRY, schema: [webPage(path, title, description)] }),
  };
}

/* ------------------------------------------------------------------ /design/ */
function design(): Built {
  const path = '/design/';
  const r = (p: string) => rel(path, p);
  const title = 'The design of HaloWing 1200: made to be looked at';
  const description = 'HaloWing 1200, part by part: a slim canopy, a 300 mm rod, a body that hides its BLDC motor, two rings of light and three sculpted 1200 mm blades.';
  const f = FINISHES.find((x) => x.id === 'walnut')!;
  const parts: [string, string, string, string][] = [
    ['canopy', 'Ceiling canopy', 'A slim, rounded canopy that sits close to the ceiling, finished like the body.', 'canopy'],
    ['rod', 'Down rod', 'A 300 mm rod: it keeps the blades well clear of the ceiling, so air can move.', 'rod'],
    ['body', 'The body', 'It holds the brushless DC motor out of sight, and both rings of light.', 'motor'],
    ['comb', 'Gold honeycomb', 'A gold honeycomb at the root of every blade, catching the light as they turn.', 'comb'],
    ['rings', 'Two rings of light', '36 LEDs below for the room, 15 above for the ceiling.', 'glow'],
    ['blades', 'Three blades', 'Sculpted and balanced, sweeping 1200 mm from tip to tip.', 'under'],
  ];
  const body = `
<header class="page-head wrap">
  <h1 class="page-h">Made to be <em>looked at.</em></h1>
  <p class="page-lede">A ceiling fan hangs in the middle of a room, so HaloWing 1200 was drawn to be seen from every angle. The motor is hidden within the body, every part shares one finish from the canopy to the blade tips, and two thin rings of light give it form at night.</p>
</header>
<section class="design-hero">
  <figure class="wrap" data-fan="s:.8 pitch:14 yaw:-14 spin:.26 light:.3"><img src="${r(img(f.id, 'hero'))}" srcset="${r(img(f.id, 'hero', true))} 800w, ${r(img(f.id, 'hero'))} 1600w" sizes="100vw" width="1600" height="1200" alt="HaloWing 1200 in ${esc(f.name)}, seen from the side" fetchpriority="high"></figure>
</section>
<section class="sec" aria-labelledby="partsH">
  <div class="wrap">
    <h2 class="sec-h" id="partsH">Nothing <em>left plain.</em></h2>
    <ol class="parts">${parts.map(([id, n, t, v], i) => `<li data-reveal id="${id}"><figure><img src="${r(v.startsWith('HD:') ? `/img/hd/${v.slice(3)}-sm.webp` : img(f.id, v, true))}" width="${v.startsWith('HD:') ? 800 : v === 'under' || v === 'hero' ? 800 : 600}" height="${v.startsWith('HD:') ? 450 : 600}" alt="${esc(n)} of HaloWing 1200 in ${esc(f.name)}" loading="lazy" decoding="async"></figure><span class="part-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(n)}</h3><p>${esc(t)}</p></li>`).join('')}</ol>
  </div>
</section>
<section class="sec deep" aria-labelledby="dimH">
  <div class="wrap split top">
    <div data-reveal><h2 class="sec-h" id="dimH">Sized for <em>Indian rooms.</em></h2>
      <p class="sec-p">The 1200 mm sweep is the most common size for bedrooms and living rooms. With its 300 mm rod, HaloWing 1200 reaches 414 mm below the ceiling.</p>
      <p class="sec-p"><a class="text-link" href="${r('/halowing-1200/#specs')}">Full specifications</a> · <a class="text-link" href="${r('/journal/ceiling-fan-size-by-room/')}">What size fan for your room?</a></p></div>
    <div class="facts" data-reveal>
      <div><b>1200<small> mm</small></b><span>Blade sweep, three blades</span></div>
      <div><b>414<small> mm</small></b><span>Ceiling to lowest point</span></div>
      <div><b>300<small> mm</small></b><span>Down rod</span></div>
      <div><b>8</b><span>Finishes, each one colour or pairing throughout</span></div>
    </div>
  </div>
</section>
<section class="sec">
  <div class="wrap split">
    <div><h2 class="sec-h">An honest <em>picture.</em></h2><p class="sec-p">The images on this site are computer renders of the final 3D design, lit as a studio would light the real fan. Finishes on screen vary with your display; before you choose, see a physical sample.</p></div>
    <div class="cta-row"><a class="btn" href="${r('/finishes/')}">See the finishes</a><a class="btn ghost" href="${r('/halowing-1200/')}">Reserve HaloWing 1200</a></div>
  </div>
</section>`;
  return {
    path, title, description, llm: 'Discover', lastmod: UPDATED, images: [img(f.id, 'hero'), img(f.id, 'motor'), img(f.id, 'canopy')],
    markdown: `# ${title}\n\n${parts.map(([, n, t]) => `- ${n}: ${t}`).join('\n')}\n\nDimensions: 1200 mm sweep, 414 mm ceiling to lowest point, 300 mm down rod. Images are computer renders of the final design.`,
    html: layout({ path, title, description, body, crumbs: [{ name: 'Design', path }], entry: ENTRY, schema: [webPage(path, title, description)], ogImage: 'img/og/halowing-1200-walnut.jpg' }),
  };
}

/* ------------------------------------------------------------------ /the-app/ */
function theApp(): Built {
  const path = '/the-app/';
  const r = (p: string) => rel(path, p);
  const title = 'The Anenoid app and Miro: control for HaloWing 1200';
  const description = 'Every HaloWing 1200 comes with a remote. The Anenoid app is coming: speed, light, Good Night and Pet Mode, plus Miro, a voice that responds to how you feel.';
  const areas: [string, string, string, string][] = [
    ['fan', 'Speed', 'From a whisper of air to a full breeze, with Breeze, Boost and Auto, and Summer and Winter modes.', 'The app’s fan screen: a speed dial with Breeze, Boost and Auto modes'],
    ['light', 'Light', 'Any colour for the light, 12 scenes for every hour of the evening, and 18 effects.', 'The app’s light screen: ring brightness and colour scenes'],
    ['goodnight', 'Good Night', 'The fan slows as you drift off, then rests until morning.', 'The app’s Good Night screen: the fan slowing overnight'],
    ['pet', 'Pet Mode', 'Gentle air for the ones who stay home, with a warning when the room gets too warm.', 'The app’s Pet Mode screen: a gentle top speed and a heat warning'],
  ];
  const faq: [string, string][] = [
    ['Do I need the app to use HaloWing 1200?', 'No. Every fan comes with its own remote for speed and light. The app adds more when it arrives; it is not required.'],
    ['When will the app be available?', 'The Anenoid app is coming soon. We will announce the date, and the phones it supports, before it is released.'],
    ['What is Miro?', 'Miro is the voice that will live inside the Anenoid app. Ask for a speed or a colour, or tell it how you feel, and the air and the light respond. It will speak English, Hindi, Tamil, Telugu, Kannada and Malayalam, and it is coming with the app.'],
    ['How will the app connect to my fan?', 'We will publish how the app connects, what it needs from your home network and how it handles your data before release, alongside its privacy notice.'],
  ];
  const body = `
<header class="page-head wrap">
  <h1 class="page-h">Your fan, <em>in your hand.</em></h1>
  <p class="page-lede">Every HaloWing 1200 comes with its own remote today. The Anenoid app is coming: speed and light in your hand, a fan that slows as you fall asleep, gentle air for pets, and Miro, a voice that listens for how you feel. These are real screens from the app in development.</p>
</header>
<section class="app-rail" aria-label="Screens from the Anenoid app">
  <div class="wrap app-grid">${areas.map(([k, n, t, alt], i) => `
    <article class="app-card" data-reveal>
      <div class="app-phone"><img src="${r(`/img/app/${k}.webp`)}" width="368" height="796" alt="${esc(alt)}"${i < 2 ? '' : ' loading="lazy"'} decoding="async"></div>
      <h2>${esc(n)}</h2><p>${esc(t)}</p>
    </article>`).join('')}
  </div>
</section>
<section class="sec miro-sec deep" aria-labelledby="miroH">
  <div class="wrap split">
    <figure class="miro-globe" aria-hidden="true"><canvas id="miroGlobe" width="440" height="440"></canvas><span class="miro-halo"></span></figure>
    <div data-reveal>
      <p class="eyebrow">Miro, inside the app · coming</p>
      <h2 class="sec-h" id="miroH">Just say <em>how you feel.</em></h2>
      <p class="sec-p">Miro is the voice that will live inside the Anenoid app. Ask for a speed or a colour, or tell it about your day, and the air and the light respond.</p>
      <ul class="miro-says" aria-label="Things you can say to Miro">
        <li>“It’s stuffy in here.”</li><li>“Time to sleep.”</li><li>“Make the light softer.”</li><li>“Turn on Pet Mode.”</li>
      </ul>
      <dl class="miro-can">
        <div><dt>The fan</dt><dd>On or off, faster or slower, Boost, Summer and Winter.</dd></div>
        <div><dt>The light</dt><dd>Brightness, colours, scenes and effects.</dd></div>
        <div><dt>The night</dt><dd>Good Night, timers, Pet Mode and Auto Comfort.</dd></div>
        <div><dt>You</dt><dd>It will also talk with you when you feel stressed or can’t sleep.</dd></div>
      </dl>
      <p class="miro-langs"><span>Six languages</span><b lang="en">English</b><b lang="hi">हिन्दी</b><b lang="ta">தமிழ்</b><b lang="te">తెలుగు</b><b lang="kn">ಕನ್ನಡ</b><b lang="ml">മലയാളം</b></p>
    </div>
  </div>
</section>
<section class="sec" aria-labelledby="remH">
  <div class="wrap split">
    <div data-reveal><h2 class="sec-h" id="remH">A remote <em>in every box.</em></h2>
      <p class="sec-p">You don’t have to wait for anything. Each HaloWing 1200 ships with its own remote to set the speed and the light.</p>
      <p class="sec-p"><a class="text-link" href="${r('/support/app-and-remote/')}">The remote and the app, in detail</a> · <a class="text-link" href="${r('/journal/smart-ceiling-fans-app-voice/')}">What smart fans are really good for</a></p></div>
    <div>${faqHtml(faq, 'app')}</div>
  </div>
</section>`;
  const app = { '@type': 'SoftwareApplication', name: 'Anenoid app', applicationCategory: 'LifestyleApplication', description: 'Companion app for the HaloWing 1200 ceiling fan (coming): speed, light, Good Night, Pet Mode and Miro voice control.', publisher: { '@type': 'Organization', name: 'Anenoid' }, screenshot: areas.map(([k]) => abs(`/img/app/${k}.webp`)) };
  return {
    path, title, description, llm: 'Discover', lastmod: UPDATED, images: areas.map(([k]) => `/img/app/${k}.webp`),
    markdown: `# ${title}\n\nA remote is included with every fan. The Anenoid app (coming):\n${areas.map(([, n, t]) => `- ${n}: ${t}`).join('\n')}\n- Miro: a voice inside the app that responds to how you feel (coming).\n\n${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}`,
    html: layout({ path, title, description, body, crumbs: [{ name: 'The app', path }], entry: ENTRY, schema: [webPage(path, title, description), app, faqLd(faq)] }),
  };
}

/* ------------------------------------------------------------------ /compare/ */
function compare(): Built {
  const path = '/compare/';
  const r = (p: string) => rel(path, p);
  const title = 'Compare HaloWing 1200 finishes side by side';
  const description = 'Compare all eight HaloWing 1200 finishes: blade and body colours, light colours and the rooms each suits. Pick two to see them side by side.';
  const rows: [string, (f: (typeof FINISHES)[number]) => string][] = [
    ['Blades', (f) => esc(f.blades)],
    ['Body', (f) => esc(f.body)],
    ['Character', (f) => esc(f.line)],
    ['Suggested light', (f) => `<ul class="ldots">${dots(f.id)}</ul>`],
    ['Goes with', (f) => esc(f.goes)],
  ];
  const rooms: [string, string, string[]][] = [
    ['Grey, concrete and steel', 'Cool, precise rooms', ['graphite', 'midnight']],
    ['Pale painted ceilings', 'Let the fan almost disappear by day', ['chalk', 'champagne']],
    ['Timber, leather, warm woods', 'Warmth that matches the furniture', ['walnut', 'espresso']],
    ['Plants, cane, terracotta', 'Natural textures and green', ['olive', 'walnut']],
    ['White walls, denim, sand', 'Classic and assured', ['ink', 'midnight']],
  ];
  const name = (id: string) => FINISHES.find((f) => f.id === id)!.name;
  const body = `
<header class="page-head wrap">
  <h1 class="page-h">Compare the <em>finishes.</em></h1>
  <p class="page-lede">Every HaloWing 1200 is the same fan: a 1200 mm BLDC fan with two rings of light and a remote. Only the finish changes, and with it the light colours we suggest. Here are all eight side by side.</p>
</header>
<section class="fcards wrap" aria-labelledby="fcH">
  <div class="fcards-head">
    <h2 class="sec-h" id="fcH">Eight finishes. <em>One fan.</em></h2>
    <div class="fcards-nav"><button class="fc-arrow prev" type="button" aria-label="Previous finishes" data-fc="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><button class="fc-arrow" type="button" aria-label="Next finishes" data-fc="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
  </div>
  <div class="fcards-row" id="fcRow" tabindex="0" role="region" aria-label="The eight finishes, scrolls sideways">${FINISHES.map((f, i) => `<a class="fcard" href="${r(finishUrl(f.id))}" style="--fw:${f.w};--fg:${f.g};--fx:${f.x};--fn:${strong(f)}"><span class="fcard-fill" aria-hidden="true"></span><span class="fcard-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><img src="${r(`/img/cut/${f.id}.webp`)}" width="832" height="461" alt="" loading="lazy" decoding="async"><span class="fcard-txt"><b>${esc(f.word)}</b><i>${esc(f.sub[0])}</i><span class="fcard-dots" aria-hidden="true">${lightsFor(f.id).map((l) => `<i style="--c:${l.hex}"></i>`).join('')}</span></span><span class="sr-only">${esc(f.name)}: see it on the product page</span></a>`).join('')}</div>
</section>
<section class="cmp-wrap wrap" aria-label="Finish comparison">
  <div class="cmp-pick" id="cmpPick" hidden>
    <label class="field"><span>First finish</span><select data-col="0">${FINISHES.map((f, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Second finish</span><select data-col="1">${FINISHES.map((f, i) => `<option value="${i}"${i === 2 ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
  </div>
  <div class="cmp-scroll" tabindex="0" role="region" aria-label="Comparison table, scrolls sideways">
    <table class="cmp" id="cmp">
      <caption class="sr-only">The eight HaloWing 1200 finishes compared</caption>
      <thead><tr><td></td>${FINISHES.map((f) => `<th scope="col"><a href="${r(finishUrl(f.id))}"><img src="${r(img(f.id, 'hero', true))}" width="800" height="600" alt="" loading="lazy" decoding="async"><span>${esc(f.name)}</span></a></th>`).join('')}</tr></thead>
      <tbody>${rows.map(([k, fn]) => `<tr><th scope="row">${k}</th>${FINISHES.map((f) => `<td>${fn(f)}</td>`).join('')}</tr>`).join('')}
        <tr><th scope="row"><span class="sr-only">Reserve</span></th>${FINISHES.map((f) => `<td><button class="btn sm" type="button" data-add="${f.id}">Reserve</button></td>`).join('')}</tr>
      </tbody>
    </table>
  </div>
  <p class="small">The same in every finish: 1200 mm sweep, brushless DC motor, two rings of light (36 + 15 LEDs), 414 mm ceiling to lowest point, 300 mm down rod, remote included. <a class="text-link" href="${r('/halowing-1200/#specs')}">Full specifications</a></p>
</section>
<section class="sec deep" aria-labelledby="roomH">
  <div class="wrap">
    <h2 class="sec-h" id="roomH">Which finish <em>for which room?</em></h2>
    <div class="cards rooms">${rooms.map(([t, s, ids]) => `<div class="card-l" data-reveal><h3>${esc(t)}</h3><p>${esc(s)}</p><p class="room-picks">${ids.map((id) => `<a class="text-link" href="${r(`/finishes/#${id}`)}">${esc(name(id))}</a>`).join(' · ')}</p></div>`).join('')}</div>
    <p class="sec-p"><a class="text-link" href="${r('/journal/choosing-a-fan-finish/')}">The full guide to choosing a finish</a></p>
  </div>
</section>`;
  return {
    path, title, description, llm: 'Discover', lastmod: UPDATED,
    markdown: `# ${title}\n\n| Finish | Blades | Body | Suggested light | Goes with |\n|---|---|---|---|---|\n${FINISHES.map((f) => `| ${f.name} | ${f.blades} | ${f.body} | ${lightsFor(f.id).map((l) => l.name).join(', ')} | ${f.goes} |`).join('\n')}\n\n## Which finish for which room\n${rooms.map(([t, s, ids]) => `- ${t} (${s}): ${ids.map(name).join(', ')}`).join('\n')}`,
    html: layout({ path, title, description, body, crumbs: [{ name: 'Compare', path }], entry: ENTRY, schema: [webPage(path, title, description)] }),
  };
}

export function discoverPages(): Built[] {
  return [finishes(), light(), design(), theApp(), compare()];
}
