/* The pages beyond the home page. Each page: its path, the title and description search engines show,
   the h1, a lede, a picture, and its sections. Words come from the home page and the policies, so a fact is
   worded the same everywhere. To add a page, add an entry; the build makes it, links it in the sitemap and
   gives it its head tags. Keep titles under 60 characters and descriptions under 160. */
import { SITE } from './site.mjs';
import { TERMS } from './policies.mjs';

export const FACTS = {
  sweep: '1200 mm',
  motor: 'Intelligent BLDC motor',
  warranty: '2 years standard, plus 1 year when you register your product',
  box: [['HaloWing 1200', 'in your chosen finish'], ['Remote control', 'five-key, 10 mm profile'], ['Mounting hardware', 'for ceiling installation'], ['Installation manual', 'with complete instructions']],
  conventional: '75–80 W',
  savedPerHour: 0.04, // kWh: rated motor power against a 75 W conventional fan, as on the home page
};

const pic = (src, alt, w = 1600, h = 900, cls = '') => `<img src="/${src}" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}>`;
const tiles = (items) => `<ul class="tiles">${items.map(([b, t]) => `<li><b>${b}</b>${t}</li>`).join('')}</ul>`;
const facts = (items) => `<ul class="facts">${items.map(([b, t]) => `<li><b>${b}</b>${t}</li>`).join('')}</ul>`;
const cta = (text = 'Reserve now', href = '/#join') => `<p class="go"><a class="cta" href="${href}">${text}</a></p>`;
const sec = (cls, inner, id = '') => `<section class="flat ${cls}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;
const two = (a, b) => `<div class="two"><div>${a}</div><div>${b}</div></div>`;
const units = (h, days) => Math.round(FACTS.savedPerHour * h * days);

export const FAQ = [
  ['What is HaloWing 1200?', `HaloWing 1200 is a smart ceiling fan by Anenoid. It has an intelligent BLDC motor, an ARGB ceiling light and ring light, a five-key remote and the Anenoid app, and comes in eight finishes.`],
  ['When will HaloWing 1200 be available?', `HaloWing 1200 launches in ${SITE.market} in ${SITE.launch}.`],
  ['How much does HaloWing 1200 cost?', `Pricing will be announced at launch. The total price, with GST and any delivery or installation charges itemised, will be displayed before an order is placed.`],
  ['Is reserving HaloWing 1200 free?', `Yes. Registration for early access is free of charge. It does not constitute an order, requires no payment and may be withdrawn at any time. You must be 18 or older.`],
  ['How much energy does HaloWing 1200 use?', `Its intelligent BLDC motor uses less than half the energy of a typical conventional ceiling fan, which uses ${FACTS.conventional} according to India’s Ministry of Power. Used 12 hours a day, that is an estimated saving of about ${units(12, 30)} units a month and ${units(12, 365)} units a year per fan. Estimates compare rated motor power with a 75 W conventional fan, excluding lighting; actual savings vary.`],
  ['What size is HaloWing 1200?', `HaloWing 1200 has a ${FACTS.sweep} blade sweep, with three contoured blades.`],
  ['Which finishes does HaloWing 1200 come in?', `Eight: Midnight Black, Walnut & Black, Graphite & Black, Chalk White, Ink Blue & White, Champagne, Espresso & Champagne, and Deep Olive & Champagne.`],
  ['What lights does HaloWing 1200 have?', `An ARGB ceiling light that lights the room from above and a ring light that frames the base. You can control both together or independently, with dynamic effects, preset scenes or a tuned white.`],
  ['What does the remote do?', `The five-key remote, 10 mm thin, has Power, Speed up and Speed down over five levels, Boost for full speed at once, a Sleep timer of up to 8 hours, and a Light key. Press the Light key for warm, neutral or cool white or off; double press to choose the ring or the ceiling light; triple press to sync both; hold for flowing RGB.`],
  ['Do I need a hub or smart plug?', `No. IoT connectivity is built into the appliance, so no smart plug, switch module or hub is required.`],
  ['Which phones does the Anenoid app work on?', `The Anenoid app will be available for Android and iPhone at launch.`],
  ['What is Miro?', `Miro is the AI assistant from Anenoid. It will be available in the Anenoid app and sets airflow and lighting from what you tell it, such as “It is movie night.” As an AI assistant, it may produce inaccurate responses.`],
  ['What is Pet Mode?', `Pet Mode keeps the airflow gentle, within a speed limit you choose for your dog, cat or bird. It is not a substitute for supervision of your pet.`],
  ['What is AC Partner?', `With your home’s approximate location, AC Partner in the app uses the local outdoor temperature to suggest an AC setting and a fan speed. A ceiling fan allows an AC setting about 2°C higher with no reduction in comfort; at approximately 6% per 1°C, that is around 12% lower AC consumption. Actual results vary.`],
  ['Does HaloWing 1200 measure room temperature?', `No. HaloWing 1200 does not measure the temperature of your room. AC Partner uses the outdoor temperature in your area.`],
  ['What warranty does HaloWing 1200 have?', `${FACTS.warranty}. Register within ${TERMS.register} of delivery for the extra year; registration is free.`],
  ['What is in the box?', `HaloWing 1200 in your chosen finish, a five-key remote control, mounting hardware for ceiling installation, and an installation manual with complete instructions.`],
  ['Who can install HaloWing 1200?', `You or your electrician. The box includes mounting hardware and an installation manual with complete instructions, and we give clear installation guidance.`],
  ['Can I return HaloWing 1200?', `All sales are final: returns for change of mind are not accepted. If your product arrives damaged, defective, incomplete or incorrect, tell us within ${TERMS.damage} of delivery for a replacement or a full refund.`],
  ['Are the product pictures real photographs?', `No. Product images are computer-generated renders. Final colours and details may vary.`],
];

export const PAGES = [
  { path: '/halowing-1200/', nav: 'HaloWing 1200', title: 'HaloWing 1200 smart ceiling fan with BLDC motor | Anenoid',
    description: 'HaloWing 1200: a 1200 mm smart ceiling fan with an intelligent BLDC motor, ARGB ceiling and ring lights, a five-key remote and one app. Eight finishes.',
    h1: 'HaloWing 1200', lede: 'A smart ceiling fan with an intelligent BLDC motor and ARGB ceiling and ring lights, available in eight interior finishes.',
    hero: ['still-hero.webp', 'HaloWing 1200 ceiling fan with its light ring glowing, seen from below'], product: true,
    body: () => [
      sec('dark', tiles([['Intelligent BLDC motor', 'A permanent-magnet motor with electronic commutation for efficient, precise speed control.'], ['Built-in IoT connectivity', 'Integrated into the appliance. No smart plug, switch module or hub required.'], ['Miro AI assistant', 'Personalised airflow and lighting, based on how you feel.'], ['ARGB lighting', 'Individually addressable colour in the ceiling light and the ring light, with dynamic effects and preset scenes.']])),
      sec('', two(`<h2>What can a drone teach a ceiling fan?</h2><p>How to move air with precision. Three contoured blades combine a high-twist root with a tapered tip, a profile derived from drone propeller design.</p>`, pic('still-detail.webp', 'Close view of a contoured HaloWing 1200 blade and the motor housing')), 'design'),
      sec('dark', two(pic('still-light.webp', 'HaloWing 1200 with its ceiling light and ring light in colour'), `<h2>What colour is tonight?</h2><p>An ARGB ceiling light paints the room from above, while the ring light frames the base. Control both together or independently.</p><p><a class="more" href="/light/">More about the light</a></p>`), 'light'),
      sec('', two(`<h2>Look inside. This fan thinks.</h2><p>Motor, lighting and IoT connectivity, engineered into a single appliance.</p>`, pic('still-inside.webp', 'HaloWing 1200 drawn apart: canopy with ceiling light, intelligent BLDC motor and ring light')), 'inside'),
      sec('dark', two(`<h2>Hold the whole room in one hand</h2><p>A five-key remote, 10 mm thin, for power, five speeds, boost, a sleep timer and the lights.</p><p><a class="more" href="/remote/">See what each key does</a></p>`, pic('still-control.webp', 'HaloWing 1200 with its five-key remote control')), 'remote'),
      sec('', two(pic('still-app.webp', 'HaloWing 1200 beside a phone showing the Anenoid app'), `<h2>Your whole home, in your pocket</h2><p>Airflow, lighting and comfort modes in one intelligent app: Breeze, Good Night, Pet Mode and AC Partner.</p><p><a class="more" href="/app/">Explore the app</a></p>`), 'app'),
      sec('dark', two(`<h2>Open the box</h2><ol>${FACTS.box.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ol>`, pic('black-close.webp', 'Close view of the fan’s motor, blades and light ring', 1000, 1000)), 'box'),
      sec('', `<h2>Technical specifications</h2><dl class="spec"><div><dt>Blade sweep</dt><dd>${FACTS.sweep}</dd></div><div><dt>Blades</dt><dd>Three, contoured</dd></div><div><dt>Motor</dt><dd>Intelligent BLDC</dd></div><div><dt>Lighting</dt><dd>ARGB ceiling light and ring light</dd></div><div><dt>Connectivity</dt><dd>Built-in IoT</dd></div><div><dt>Control</dt><dd>Five-key remote and the Anenoid app</dd></div><div><dt>Comfort modes</dt><dd>Breeze, Good Night, Pet Mode, AC Partner</dd></div><div><dt>Finishes</dt><dd>Eight</dd></div><div><dt>Warranty</dt><dd>2 years, +1 on registration</dd></div><div><dt>Availability</dt><dd>${SITE.market}, from ${SITE.launch}</dd></div></dl><small class="note">Specifications are subject to change before launch. Product images are computer-generated renders.</small>`, 'specifications'),
      sec('glow', two(`<h2>Be among the first</h2><p>Receive pricing, availability and launch information for HaloWing 1200. Reservation is free and without obligation.</p>`, cta())),
    ] },

  { path: '/finishes/', nav: 'Finishes', title: 'Eight HaloWing 1200 finishes for your interior | Anenoid',
    description: 'Midnight Black, Walnut & Black, Graphite & Black, Chalk White, Ink Blue & White, Champagne, Espresso & Champagne and Deep Olive & Champagne.',
    h1: 'Eight characters. Which one is yours?', lede: 'Eight coordinated blade and housing finishes, each with the interiors it suits.',
    hero: ['still-finish.webp', 'HaloWing 1200 finishes side by side'],
    body: ({ finishes }) => [
      sec('', `<div class="finish-list">${finishes.map((f) => `<article class="finish" id="${f.id}"><div class="pics">${pic(`${f.id}-close.webp`, `Close view of the fan in ${f.name}: ${f.parts.toLowerCase()}`, 1000, 1000)}${pic(`${f.id}-day.webp`, `HaloWing 1200 in ${f.name} on the ceiling of a room by day`, 1920, 1358)}</div><h2>${f.name}</h2><p class="parts">${f.parts}</p><p>${f.line}</p><p><b>Recommended for</b> ${f.pairs}</p><p><a class="more" href="/#finish">Preview it on the live fan</a></p></article>`).join('')}</div>`),
      sec('glow', two(`<h2>Found yours?</h2><p>Reserve HaloWing 1200 in your finish. Reservation is free and without obligation.</p>`, cta())),
    ] },

  { path: '/light/', nav: 'Light', title: 'ARGB ceiling light and ring light | HaloWing 1200',
    description: 'HaloWing 1200 has an ARGB ceiling light and a ring light: full colour, dynamic effects, preset scenes and tuned whites, together or independently.',
    h1: 'What colour is tonight?', lede: 'An ARGB ceiling light paints the room from above, while the ring light frames the base. Control both together or independently.',
    hero: ['still-light.webp', 'HaloWing 1200 with its ceiling light and ring light in colour'],
    body: () => [
      sec('dark', tiles([['Ceiling light', 'Individually addressable colour that washes the ceiling and lights the room from above.'], ['Ring light', 'A ring of individually addressable colour that frames the base of the fan.'], ['Scenes and effects', 'Dynamic effects and preset scenes, or a tuned white, in the Anenoid app.'], ['Together or apart', 'Set both lights as one, or each on its own.']])),
      sec('', two(`<h2>One key, four gestures</h2><p>The Light key on the remote does four things.</p>${facts([['Press', 'Warm white, neutral white, cool white, off.'], ['Double press', 'Choose the ring light or the ceiling light.'], ['Triple press', 'Both lights in sync.'], ['Hold', 'Flowing RGB.']])}`, pic('still-control.webp', 'HaloWing 1200 with its five-key remote control'))),
      sec('dark', two(pic('app-light.webp', 'Anenoid app, light screen: a colour ring around the fan, with Together, Ceiling and Ring, brightness and whites', 720, 1415, 'phone-pic'), `<h2>Touch the colour ring, and the room follows</h2><p>Choose scenes, effects or a tuned white in the Anenoid app.</p><p><a class="more" href="/app/">Explore the app</a></p>`)),
      sec('glow', two(`<h2>Be among the first</h2><p>Receive pricing, availability and launch information for HaloWing 1200.</p>`, cta())),
    ] },

  { path: '/remote/', nav: 'Remote', title: 'HaloWing 1200 five-key remote control | Anenoid',
    description: 'A five-key remote, 10 mm thin: power, five speed levels, boost, a sleep timer of up to 8 hours and one light key with four gestures.',
    h1: 'Hold the whole room in one hand', lede: 'Press a key. The fan above you answers.',
    hero: ['still-control.webp', 'HaloWing 1200 with its five-key remote control'],
    body: () => [
      sec('', two(`<h2>Five keys</h2>${facts([['Power', 'Fan on or off.'], ['Speed up and Speed down', 'Five levels.'], ['Boost', 'Full speed at once.'], ['Sleep timer', 'Up to 8 hours: 1, 2, 4 or 8 hours.'], ['Light', 'Four gestures, one key: press for warm, neutral or cool white or off; double press for the ring or the ceiling light; triple press to sync both; hold for flowing RGB.']])}`, pic('remote.webp', 'The HaloWing 1200 remote control: five keys on a 10 mm profile', 286, 1200, 'remote-pic'))),
      sec('glow', two(`<h2>Try it on the live fan</h2><p>Press the keys of the 3D remote on the home page and watch the fan answer.</p>`, cta('Try the remote', '/#control'))),
    ] },

  { path: '/app/', nav: 'The app', title: 'Anenoid app: control your ceiling fan from anywhere',
    description: 'One intelligent app for HaloWing 1200: speed dial, Breeze and Boost, a colour ring for the lights, Good Night, Pet Mode, AC Partner and Miro.',
    h1: 'Your whole home, in your pocket', lede: 'Unified control of airflow, lighting and comfort modes. Available for Android and iPhone at launch.',
    hero: ['still-app.webp', 'HaloWing 1200 beside a phone showing the Anenoid app'],
    body: () => [
      ...[
        ['Home', 'home', 'Anenoid app, home screen: connected fans shown live in each room, the outdoor temperature, and a new device found nearby', 'Sign in once and control every Anenoid device from anywhere.'],
        ['Speed', 'speed', 'Anenoid app, airflow screen: a touch dial around the live fan, set to speed 3, with Normal, Breeze and Boost', 'Turn the dial around the live fan, or select Breeze or Boost.'],
        ['Light', 'light', 'Anenoid app, light screen: a colour ring around the fan, with Together, Ceiling and Ring, brightness and whites', 'Touch the colour ring, and the room follows. Choose scenes, effects or a tuned white.'],
        ['Good Night', 'night', 'Anenoid app, Good Night: a speed curve with points you drag', 'Draw the night. The fan follows your curve as you fall asleep.'],
        ['Pet Mode', 'pet', 'Anenoid app, Pet Mode for a dog, with a speed limit', 'Gentle airflow, with a speed limit you choose for your dog, cat or bird.'],
      ].map(([h, shot, alt, text], i) => sec(i % 2 ? 'dark' : '', two(i % 2 ? pic(`app-${shot}.webp`, alt, 720, 1415, 'phone-pic') : `<h2>${h}</h2><p>${text}</p>`, i % 2 ? `<h2>${h}</h2><p>${text}</p>` : pic(`app-${shot}.webp`, alt, 720, 1415, 'phone-pic')), shot)),
      sec('dark', two(`<h2>AC Partner</h2><p>Moving air feels cooler. With your home’s location, AC Partner in the app uses the local outdoor temperature to suggest an AC setting and a fan speed. You set the AC and the fan.</p><small class="note">A ceiling fan allows an AC setting <a href="https://www.energy.gov/energysaver/fans-cooling">about 2°C higher with no reduction in comfort</a>. At <a href="https://pib.gov.in/PressReleasePage.aspx?PRID=1537124">approximately 6% per 1°C</a>, that is around 12% lower AC consumption. Actual results vary.</small>`, pic('still-ac.webp', 'HaloWing 1200 moving air in a cool room')), 'ac-partner'),
      sec('', two(pic('still-mind.webp', 'HaloWing 1200 lit by Miro to suit the moment'), `<h2>Meet Miro</h2><p>Do not set it. Just say it. Miro sets airflow and lighting from how you feel.</p><p><a class="more" href="/miro/">More about Miro</a></p>`)),
      sec('glow', two(`<h2>Be among the first</h2><p>Receive pricing, availability and launch information for HaloWing 1200 and the Anenoid app.</p>`, cta())),
    ] },

  { path: '/miro/', nav: 'Miro AI', title: 'Miro, the AI assistant from Anenoid',
    description: 'Do not set it. Just say it. Miro, in the Anenoid app, sets airflow and lighting from how you feel: movie night, a hot day, guests, sleep.',
    h1: 'Do not set it. Just say it.', lede: 'Meet Miro, the AI from Anenoid: personalised airflow and lighting, based on how you feel.',
    hero: ['still-mind.webp', 'HaloWing 1200 lit by Miro to suit the moment'],
    body: () => [
      sec('dark', `<h2>Say the moment</h2>${tiles([['“It is movie night.”', 'Lights down: ceiling light off, ring light deep blue, speed 2.'], ['“I just came in from the heat.”', 'Air first: boost for 10 minutes, cool white, then speed 3.'], ['“Guests arrive in ten minutes.”', 'The room ready before they are: Aurora on both lights, speed 4.'], ['“I cannot sleep.”', 'Everything slows down: violet light fading out, speed 3 to 1, off at 6 hours.']])}<small class="note">Examples of how Miro responds. Miro will be available in the Anenoid app. As an AI assistant, Miro may produce inaccurate responses, and it does not provide medical advice.</small>`),
      sec('glow', two(`<h2>Try Miro now</h2><p>Tell the Miro demonstration on the home page about your moment.</p>`, cta('Try Miro', '/#mind'))),
    ] },

  { path: '/energy/', nav: 'Energy', title: 'BLDC ceiling fan energy savings calculator | Anenoid',
    description: 'HaloWing 1200’s BLDC motor uses less than half the energy of a typical 75–80 W conventional fan: about 14 units a month per fan at 12 hours a day.',
    h1: 'Less than half the energy. See the difference.', lede: 'An intelligent BLDC motor uses less than half the energy of a typical conventional ceiling fan.',
    hero: ['still-eco.webp', 'HaloWing 1200 in a bright room by day'],
    body: () => [
      sec('', `<h2>Estimated saving per fan</h2><div class="table"><table><caption>Compared with a 75 W conventional fan, excluding lighting</caption><thead><tr><th scope="col">Daily use</th><th scope="col">Monthly saving</th><th scope="col">Annual saving</th></tr></thead><tbody>${[4, 8, 12, 16, 24].map((h) => `<tr><th scope="row">${h} hours</th><td>${units(h, 30)} units</td><td>${units(h, 365)} units</td></tr>`).join('')}</tbody></table></div><small class="note">Conventional fans typically use <a href="https://pib.gov.in/PressReleasePage.aspx?PRID=1974191">${FACTS.conventional}, according to the Ministry of Power</a>. Estimates compare rated motor power with a 75 W conventional fan, excluding lighting, at continuous use. Airflow varies between models and actual savings may vary. One unit is one kilowatt-hour.</small>${cta('Try the calculator', '/#energy')}`),
      sec('dark', two(`<h2>Feel cooler, set the AC higher</h2><p>A ceiling fan allows an AC setting <a href="https://www.energy.gov/energysaver/fans-cooling">about 2°C higher with no reduction in comfort</a>. At <a href="https://pib.gov.in/PressReleasePage.aspx?PRID=1537124">approximately 6% per 1°C</a>, that is around 12% lower AC consumption. Actual results vary.</p><p><a class="more" href="/app/#ac-partner">How AC Partner helps</a></p>`, pic('still-ac.webp', 'HaloWing 1200 moving air in a cool room'))),
      sec('glow', two(`<h2>Be among the first</h2><p>Receive pricing, availability and launch information for HaloWing 1200.</p>`, cta())),
    ] },

  { path: '/about/', nav: 'About', title: 'About Anenoid: integrated appliances with built-in IoT',
    description: 'Anenoid builds home appliances with IoT connectivity and AI integrated as standard, managed in one platform. HaloWing 1200 is the first.',
    h1: 'Every home. Smart by default.', lede: 'Integrated appliances with built-in IoT.',
    hero: ['still-vision.webp', 'HaloWing 1200 on a ceiling at dusk'],
    body: () => [
      sec('dark', `<div class="creed"><div><h3>Our vision</h3><p>Every home.<br>Smart by default.</p></div><div><h3>Our mission</h3><p>Integrated appliances with built-in IoT.</p></div></div>`),
      sec('', two(`<h2>Why does a smart home need so many devices?</h2><p>It does not. A usual smart home needs an appliance, a smart plug, a switch module, a hub and multiple apps. Anenoid integrates IoT into the appliance itself, managed through one AI platform.</p>`, pic('still-eco.webp', 'HaloWing 1200 in a bright room by day'))),
      sec('dark', `<h2>HaloWing 1200 is the first</h2><p class="lead">Anenoid is developing a complete portfolio of home appliances with IoT connectivity and artificial intelligence integrated as standard. HaloWing 1200 is the first. Further categories are planned, all designed for one platform.</p>${cta('Meet HaloWing 1200', '/halowing-1200/')}`),
    ] },

  { path: '/faq/', nav: 'Questions', title: 'HaloWing 1200 questions and answers | Anenoid',
    description: 'Answers about HaloWing 1200: launch date, price, energy use, size, finishes, lights, remote, app, Miro, Pet Mode, warranty, installation and returns.',
    h1: 'Questions and answers', lede: 'Everything we can tell you about HaloWing 1200 before launch.', faq: true,
    body: () => [sec('', `<div class="faq">${FAQ.map(([q, a], i) => `<details${i < 3 ? ' open' : ''}><summary><h2>${q}</h2></summary><p>${a}</p></details>`).join('')}</div><p class="after">Another question? <a class="more" href="/contact/">Write to us</a></p>`)] },

  { path: '/support/', nav: 'Help centre', title: 'Help centre: installation, warranty and support | Anenoid',
    description: 'Installation guidance, warranty, the Anenoid app, your data and how to reach Anenoid customer care for HaloWing 1200.',
    h1: 'Help centre', lede: 'Installation guidance, warranty and answers, for you or your electrician.',
    body: () => [
      sec('', `<div class="help">${[
        ['Installation', 'The box includes mounting hardware for ceiling installation and an installation manual with complete instructions. We give clear guidance for you or your electrician.', '/faq/', 'Installation questions'],
        ['Warranty', 'Up to 3 years: 2 years standard, plus 1 year when you register your product within 30 days of delivery.', '/warranty/', 'Warranty terms'],
        ['Questions', 'Launch date, price, energy use, finishes, lights, the remote and the app.', '/faq/', 'Read the answers'],
        ['The app', 'Airflow, lighting and comfort modes in one intelligent app, for Android and iPhone at launch.', '/app/', 'About the app'],
        ['Your data', 'Delete, correct or see your data, or unsubscribe from launch emails.', '/your-data/', 'Make a request'],
        ['Contact', `Write to ${SITE.email}. A person will reply.`, '/contact/', 'Contact us'],
      ].map(([h, t, href, link]) => `<article><h2>${h}</h2><p>${t}</p><a class="more" href="${href}">${link}</a></article>`).join('')}</div>`)] },

  { path: '/warranty/', nav: 'Warranty', title: 'HaloWing 1200 warranty: up to 3 years | Anenoid',
    description: 'HaloWing 1200 has a 2-year standard warranty from delivery, plus 1 year when you register the product within 30 days. Registration is free.',
    h1: 'Up to 3 years’ warranty', lede: FACTS.warranty + '.',
    body: () => [sec('', `<div class="prose"><h2>Standard warranty</h2><p>HaloWing 1200 includes a standard warranty of 2 years from delivery.</p><h2>One more year when you register</h2><p>An additional 1 year is available <b>only to customers who register the product within ${TERMS.register} of delivery</b>. Registration is free. Unregistered products are covered by the 2-year standard warranty.</p><h2>What it covers</h2><p>The warranty covers defects in materials and workmanship and is in addition to your statutory rights.</p><h2>What it does not cover</h2><p>Damage caused after delivery by misuse, incorrect installation, unauthorised repair or unsuitable power supply.</p><h2>Damaged on arrival?</h2><p>Tell us within ${TERMS.damage} of delivery. See the <a href="/refunds/">refund policy</a>.</p><p>Questions? Write to <a href="mailto:${SITE.email}">${SITE.email}</a>.</p></div>`)] },

  { path: '/contact/', nav: 'Contact', title: 'Contact Anenoid customer care',
    description: 'Write to Anenoid about HaloWing 1200, your reservation, a grievance or your data. Email info@anenoid.com or use the form; a person will reply.',
    h1: 'Write to us', lede: 'About HaloWing 1200, your reservation, a complaint or your data. A person will reply.', contact: true,
    body: () => [sec('', two(`<h2>Customer care</h2><p>Email <a href="mailto:${SITE.email}">${SITE.email}</a>, or use the form.</p><p>Complaints are acknowledged within ${TERMS.grievanceAck} and resolved within ${TERMS.grievanceFix}. See <a href="/business-details/">Business details and grievances</a>.</p><p>To delete, correct or see your data, use <a href="/your-data/">Your data</a>.</p>`,
      `<form id="contactForm" class="card" novalidate action="/api/submit/" method="post"><input type="hidden" name="kind" value="contact">
        <label for="cName">Your name</label><input id="cName" name="name" autocomplete="name" maxlength="120" required>
        <label for="cEmail">Email address</label><input id="cEmail" name="email" type="email" autocomplete="email" maxlength="254" required>
        <label for="cPhone">Phone <span class="opt">(optional)</span></label><input id="cPhone" name="phone" type="tel" autocomplete="tel" maxlength="20" inputmode="tel">
        <label for="cTopic">About</label><select id="cTopic" name="topic"><option>HaloWing 1200</option><option>My reservation</option><option>A complaint</option><option>Business or press</option><option>Something else</option></select>
        <label for="cMsg">Message</label><textarea id="cMsg" name="message" rows="6" maxlength="5000" required></textarea>
        <div class="trap" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
        <small>We use your details only to reply. See our <a href="/privacy/">privacy policy</a>.</small>
        <button type="submit" class="send">Send message</button>
        <p role="status" class="status"></p>
      </form>`))] },
];

/* Old addresses from the previous site, sent to the nearest new page so links and search rankings carry over. */
export const REDIRECTS = [
  ['/design/', '/halowing-1200/#design'], ['/the-app/', '/app/'], ['/compare/', '/halowing-1200/#specifications'],
  ['/support/faq/', '/faq/'], ['/support/installation/', '/support/'], ['/support/care/', '/support/'], ['/support/app-and-remote/', '/remote/'],
  ['/legal/', '/privacy/'], ['/legal/privacy/', '/privacy/'], ['/legal/terms/', '/terms/'], ['/legal/shipping/', '/terms/'],
  ['/legal/returns/', '/refunds/'], ['/legal/warranty/', '/warranty/'], ['/legal/cookies/', '/cookies/'], ['/legal/grievance/', '/business-details/'],
  ['/bag/', '/#join'], ['/checkout/', '/#join'], ['/order/', '/#join'],
];
