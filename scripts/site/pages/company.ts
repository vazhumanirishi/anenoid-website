/** About Anenoid and Contact. No invented history: only what the product itself shows. */
import { SITE, COMPANY } from '../../../site.config';
import { layout, rel, abs, esc, ICON } from '../html';
import type { Built } from '../types';

export function organization(): object {
  const o: Record<string, unknown> = {
    '@type': 'Organization', '@id': abs('/#organization'), name: SITE.name, url: SITE.url, logo: abs('favicon.svg'),
    slogan: SITE.tagline, email: COMPANY.email,
  };
  if (COMPANY.legalName) o.legalName = COMPANY.legalName;
  if (COMPANY.phone) o.telephone = COMPANY.phone;
  if (COMPANY.address) o.address = { '@type': 'PostalAddress', streetAddress: COMPANY.address, addressCountry: 'IN' };
  const same = Object.values(COMPANY.social).filter(Boolean);
  if (same.length) o.sameAs = same;
  o.contactPoint = { '@type': 'ContactPoint', contactType: 'customer service', email: COMPANY.email, areaServed: 'IN', availableLanguage: ['en'], ...(COMPANY.phone ? { telephone: COMPANY.phone } : {}) };
  return o;
}

const pending = (label: string) => `<span class="pending">${label} to be announced</span>`;

function about(): Built {
  const path = '/about/';
  const from = (to: string) => rel(path, to);
  // one finish on a page: every picture here is Midnight Black, the finish the page wears
  const shots = [['midnight', 'hero', 'HaloWing 1200 in Midnight Black'], ['midnight', 'glow', 'Both rings of light glowing, seen from below'], ['midnight', 'motor', 'The body that hides the motor'], ['midnight', 'under', 'HaloWing 1200 seen from below'], ['midnight', 'canopy', 'The ceiling canopy']];
  const principles: [string, string][] = [
    ['One finish, canopy to blade tip', 'The canopy, the down rod and the motor body share one finish; the three blades wear another chosen to sit with it. Nothing is left plain, nothing is an afterthought.'],
    ['Two rings of light', 'A ring of 36 LEDs beneath the blades lights the room; a ring of 15 washes the ceiling above. Warm white to unwind, or any colour you choose in the app.'],
    ['A quiet motor, out of sight', 'A brushless DC motor sits hidden within the body. You hear moving air rather than a machine, and control speed in fine steps.'],
    ['Drawn for every angle', 'A ceiling fan is the largest object most rooms hang in the air. We treat it as something you will look at every day, from every angle.'],
    ['About our pictures', 'The images on this site are computer renders of the 3D design, and we say so. Screens show colour differently, so we recommend choosing a finish from a physical sample.'],
  ];
  const body = `<section class="page-head wrap" id="top">
    <h1 class="page-h" data-reveal>The art of <em>moving air.</em></h1>
    <p class="page-lede" data-reveal>Anenoid makes ceiling fans for people who care how a room looks and feels. Our first, HaloWing 1200, is a 1200 mm fan with a brushless DC motor, two rings of light and eight finishes, designed for Indian homes.</p>
  </section>
  <section class="sec"><div class="wrap split top">
    <div><h2 class="sec-h">For rooms that are <em>thought about.</em></h2>
      <figure class="ab-fig" data-fan="pitch:20 yaw:24 spin:.22 light:.4"><img src="${from('/img/products/halowing-1200-midnight-hero-sm.webp')}" alt="HaloWing 1200 in Midnight Black" width="800" height="600" loading="lazy"></figure></div>
    <div class="sec-p ab-copy"><p>Most ceiling fans are chosen last and noticed least. Yet in an Indian home a fan turns for most of the year, above the bed and the sofa, in the middle of every ceiling.</p><p>HaloWing 1200 is for people who would rather it belonged there: who chose the walls, the timber and the lamps with care, and want the thing above them to be part of the same idea.</p></div>
  </div></section>
  <section class="sec deep" aria-labelledby="prTitle"><div class="wrap">
    <h2 class="sec-h" id="prTitle">Five things you can <em>see in the fan.</em></h2>
    <ol class="ab-list">${principles.map(([h, p], i) => `<li data-reveal><figure class="ab-shot"><img src="${from('/img/products/halowing-1200-' + shots[i][0] + '-' + shots[i][1] + '-sm.webp')}" alt="${shots[i][2]}" loading="lazy" width="600" height="${shots[i][1] === 'hero' || shots[i][1] === 'under' ? 450 : 600}"></figure><div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol>
  </div></section>
  <section class="sec" aria-labelledby="pubTitle"><div class="wrap split top">
    <div><h2 class="sec-h" id="pubTitle">What we will <em>publish.</em></h2><p class="sec-p">We would rather tell you something is not confirmed than guess. Before we take a single order, these will be on this site:</p></div>
    <ul class="ab-pub">
      <li><b>Price</b><span>The full price including GST, and the MRP.</span></li>
      <li><b>Tested performance</b><span>Rated power, air delivery and speed.</span></li>
      <li><b>Certification</b><span>Energy labelling and safety certification, only once earned.</span></li>
      <li><b>Warranty</b><span>What is covered, for how long, and how to claim.</span></li>
      <li><b>Company details</b><span>Our registered name, address and grievance officer.</span></li>
      <li><b>Delivery</b><span>Where we deliver first, and how long it takes.</span></li>
    </ul>
  </div></section>
  <section class="sec"><div class="wrap cta-card">
    <div><h2 class="sec-h">See how it is <em>made.</em></h2><p class="sec-p">The design story of HaloWing 1200, and our journal of plain guides to living with a ceiling fan.</p></div>
    <div class="cta-acts"><a class="btn" href="${from('/design/')}">Design and materials ${ICON.arrow}</a><a class="btn ghost" href="${from('/journal/')}">The journal</a></div>
  </div></section>`;
  const title = 'About Anenoid: makers of the HaloWing 1200 fan';
  const description = 'Anenoid makes ceiling fans for rooms that are thought about. HaloWing 1200: a 1200 mm BLDC fan with two rings of light in eight finishes, for Indian homes.';
  return { path, title, description, llm: 'Company',
    markdown: `Anenoid makes ceiling fans. HaloWing 1200 is its first: 1200 mm, BLDC motor, two rings of light, eight finishes.\n\n${principles.map(([h, p]) => `- ${h}: ${p}`).join('\n')}`,
    html: layout({ path, title, description, body, crumbs: [{ name: 'About', path }], schema: [{ '@type': 'AboutPage', name: title, url: abs(path), mainEntity: { '@id': abs('/#organization') } }, organization()] }) };
}

function contact(): Built {
  const path = '/contact/';
  const from = (to: string) => rel(path, to);
  const topics = ['Ordering', 'Installation', 'Product question', 'Partnership / trade', 'Press', 'Other'];
  const body = `<section class="page-head wrap" id="top">
    <h1 class="page-h" data-reveal>Write to <em>us.</em></h1>
    <p class="page-lede" data-reveal>Questions about HaloWing 1200, an order, an installation or a project: send us a note and a person will reply by email.</p>
  </section>
  <section class="wrap ct-grid">
    <form class="ct-form" data-form="contact" data-subject="Anenoid website: contact" data-thanks="Thank you. We have your message and will reply by email." novalidate>
      <div class="fields">
        <label class="field"><span>Your name</span><input name="name" autocomplete="name" required data-req="Please tell us your name."><em class="err" data-err="name"></em></label>
        <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required data-req="Please give an email so we can reply."><em class="err" data-err="email"></em></label>
        <label class="field"><span>Phone (optional)</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel"><em class="err" data-err="phone"></em></label>
        <label class="field"><span>Topic</span><select name="topic">${topics.map((t) => `<option>${t}</option>`).join('')}</select></label>
        <label class="field full"><span>Your message</span><textarea name="message" rows="5" required data-req="Please write a short message."></textarea><em class="err" data-err="message"></em></label>
        <div class="field full">
          <label class="check"><input type="checkbox" name="consent" value="yes" required data-req="Please agree so we can use your details to reply."><span>I agree that Anenoid may use these details to reply to me, as described in the <a href="${from('/legal/privacy/')}">privacy notice</a>.</span></label>
          <em class="err" data-err="consent"></em>
        </div>
      </div>
      <button class="btn" type="submit">Send message ${ICON.arrow}</button>
      <p class="form-note" data-note aria-live="polite">We use your details only to answer this message.</p>
    </form>
    <aside class="ct-side" aria-label="Other ways to reach us">
      <div class="ct-item"><p class="eyebrow">Email</p><a class="ct-big" href="mailto:${COMPANY.email}">${esc(COMPANY.email)}</a></div>
      <div class="ct-item"><p class="eyebrow">Phone</p>${COMPANY.phone ? `<a class="ct-big" href="tel:${esc(COMPANY.phone.replace(/\s+/g, ''))}">${esc(COMPANY.phone)}</a>` : pending('Number')}</div>
      <div class="ct-item"><p class="eyebrow">Hours</p>${COMPANY.hours ? `<p>${esc(COMPANY.hours)}</p>` : pending('Hours')}</div>
      <div class="ct-item"><p class="eyebrow">Registered office</p>${COMPANY.address ? `<p>${esc(COMPANY.address)}</p>` : pending('Address')}</div>
      <div class="ct-item"><p class="eyebrow">Quicker answers</p><p class="ct-links"><a class="text-link" href="${from('/support/faq/')}">FAQ</a><a class="text-link" href="${from('/support/installation/')}">Installation guide</a><a class="text-link" href="${from('/legal/grievance/')}">Grievance redressal</a></p></div>
    </aside>
  </section>`;
  const title = 'Contact Anenoid: questions, orders and support';
  const description = 'Contact Anenoid about HaloWing 1200: product questions, orders, installation, trade and press. Send a message and a person will reply by email.';
  return { path, title, description, llm: 'Company',
    html: layout({ path, title, description, body, crumbs: [{ name: 'Contact', path }], schema: [{ '@type': 'ContactPage', name: title, url: abs(path), mainEntity: { '@id': abs('/#organization') } }, organization()] }) };
}

export function companyPages(): Built[] {
  return [about(), contact()];
}
