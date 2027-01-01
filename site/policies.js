/* Terms chosen for launch. Change them here and every policy updates. */
const TERMS = { damage: '10 days', process: '15 days', refund: '7–10 working days', keep: '12 months', register: '30 days' };
/* BEFORE taking orders or collecting real emails, the law needs these shown in "Business details":
   legal name, address, customer care email and phone, grievance officer (name, role, contact), GSTIN if registered,
   and the fan's country of origin. Add them as [label, value] pairs here and they appear by themselves. */
const DETAILS = [];
{
const row = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
const rows = (...r) => `<dl>${r.join('')}</dl>`;
const soon = '<p>Contact details will be published before early access opens.</p>';
const contact = DETAILS.length ? rows(...DETAILS.map(([t, v]) => row(t, v))) : soon;
window.POLICIES = [
  { id: 'privacy', name: 'Privacy', title: 'Privacy policy', body: `
    <p>This website is a preview, and its forms do not currently store or transmit data. This policy takes effect when early access opens. We collect only the data we require, do not sell personal data, and delete it on request. It has been prepared with reference to the Digital Personal Data Protection Act, 2023.</p>
    <h3>Data we collect and purpose</h3>
    ${rows(row('Your email', 'To send pricing, availability and launch information for HaloWing 1200, where you have registered.'), row('The finish in your basket', 'To record the product configuration you are interested in.'), row('Technical records', 'Our hosting provider may log your IP address and browser type for security purposes.'))}
    <p>We do not request your name, telephone number, address, location or payment details on this website.</p>
    <h3>Location in the Anenoid app</h3>
    <p>Sharing your home’s location in the app is optional. AC Partner uses it only to look up the outdoor temperature in your area and suggest an AC setting and a fan speed. HaloWing 1200 does not measure the temperature of your room.</p>
    <ul><li><b>What we store:</b> only the approximate area of your home, never an exact address. You can choose it on a map, type your city or use your phone’s location. The app does not track your movements.</li><li><b>Who receives it:</b> a weather service receives approximate coordinates, without your name or contact details.</li><li><b>Your control:</b> you can update the location when you move, or remove it, at any time in the app’s settings. Without it, you choose the kind of day yourself.</li><li><b>Retention:</b> we keep the location until you remove it or delete your account.</li></ul>
    <h3>Your consent</h3>
    <p>We use your email address only with your explicit consent. You may withdraw consent at any time through <a href="#data" data-policy="data">Your data</a>, and every marketing email includes an unsubscribe link.</p>
    <h3>Disclosure</h3>
    <p>Personal data is accessible only to Anenoid and to service providers that process forms and emails on our behalf. We do not share personal data with advertisers.</p>
    <h3>Retention</h3>
    <p>Registration data is retained for <b>${TERMS.keep}</b>, or until you request deletion, whichever is earlier. It is then deleted or anonymised, unless retention is required by law.</p>
    <h3>Your rights</h3>
    <p>You may request access to, correction of or deletion of your data, withdraw consent, or nominate a representative through <a href="#data" data-policy="data">Your data</a>. If you are not satisfied with our response, you may file a complaint with the Data Protection Board of India.</p>
    <h3>Children</h3>
    <p>Registration is restricted to persons aged 18 or older. We do not knowingly collect children’s data and will delete any that we identify.</p>
    <h3>Data breaches</h3>
    <p>In the event of a personal data breach, we will notify affected individuals and the Data Protection Board as required by law.</p>
    <h3>Contact</h3><p>Anenoid is responsible for the personal data described in this policy. A contact for privacy grievances will be published before early access opens. See <a href="#business" data-policy="business">Business details</a>.</p>` },
  { id: 'terms', name: 'Terms', title: 'Terms and conditions', body: `
    <h3>Early access</h3>
    <p>Registration for early access is free of charge. It does not constitute an order, requires no payment and may be withdrawn at any time. Applicants must be 18 or older.</p>
    <h3>Price and charges</h3>
    <p>Pricing will be announced at launch. The total price, with GST and any delivery or installation charges itemised, will be displayed before an order is placed. No items or charges will be added without your selection.</p>
    <h3>The product</h3>
    <p>Product images are computer-generated renders, and final colours and details may vary. Specifications are subject to change before launch. Final specifications will be displayed before an order is placed.</p>
    <h3>Energy figures</h3>
    <p>Energy savings are estimates. Actual savings depend on the appliances replaced, room conditions, climate and usage. Estimates exclude lighting.</p>
    <h3>The app and Miro</h3>
    <p>The Anenoid app will be available for Android and iPhone. Miro is an AI assistant and may produce inaccurate responses. It does not provide medical advice. Pet Mode is not a substitute for supervision of your pet.</p>
    <h3>Warranty</h3>
    <p>HaloWing 1200 includes a standard warranty of 2 years from delivery. An additional 1 year is available <b>only to customers who register the product within ${TERMS.register} of delivery</b>. Registration is free. Unregistered products are covered by the 2-year standard warranty. The warranty covers defects in materials and workmanship and is in addition to your statutory rights.</p>
    <h3>Intellectual property</h3>
    <p>The Anenoid name, images and text may not be used commercially without prior written permission.</p>
    <h3>Governing law</h3>
    <p>These terms are governed by the laws of India. They do not limit your rights under the Consumer Protection Act, 2019, including your right to approach the consumer commission where you reside.</p>` },
  { id: 'refunds', name: 'Refunds', title: 'Cancellation, returns and refund policy', body: `
    <p>No products are currently sold or charged for on this website. This policy applies to purchases made directly from Anenoid once sales open.</p>
    <h3>Cancellation</h3>
    <p>An order may be cancelled free of charge, for a full refund, at any time before dispatch. Orders cannot be cancelled after dispatch.</p>
    <h3>Returns</h3>
    <p><b>All sales are final.</b> Anenoid does not accept returns or exchanges for change of mind, choice of finish or incorrect purchase.</p>
    <h3>Damaged, defective or incorrect products</h3>
    <p>Notify us within <b>${TERMS.damage}</b> of delivery if your product arrives damaged, defective, incomplete, incorrect or materially different from its description. Please provide:</p>
    <ul><li>your order number and invoice;</li><li>clear photographs or a video of the issue; and</li><li>the product with its original packaging and accessories, where available.</li></ul>
    <p>We may inspect the product before confirming the claim. Once confirmed, we will collect it at our cost and provide a replacement or a full refund.</p>
    <h3>Late delivery</h3>
    <p>If an order is delivered later than the confirmed delivery date, you may refuse it for a full refund, unless the delay was caused by events beyond our control.</p>
    <h3>Exclusions</h3>
    <p>This policy does not cover damage caused after delivery by misuse, incorrect installation, unauthorised repair or unsuitable power supply. Faults that develop in normal use are covered by the product warranty.</p>
    <h3>Refunds</h3>
    <p>Refunds are processed within <b>${TERMS.process}</b> of receiving the returned product and credited to the original payment method within a further <b>${TERMS.refund}</b>. Refunds for cancelled orders are credited within <b>${TERMS.refund}</b> of cancellation. Cash-on-delivery orders are refunded by UPI or bank transfer.</p>
    <h3>Cancellation by Anenoid</h3>
    <p>If we cancel an order, you will receive a full refund.</p>
    <h3>Statutory rights</h3>
    <p>This policy does not limit your rights under the Consumer Protection Act, 2019 and the Consumer Protection (E-Commerce) Rules, 2020, including your rights if a product is defective.</p>
    <h3>Contact</h3><p>Submit requests through the contact listed in <a href="#business" data-policy="business">Business details</a>, quoting your order number.</p>` },
  { id: 'cookies', name: 'Cookies', title: 'Cookie policy', body: `
    <p>This website does not use advertising or tracking cookies. It stores two items locally in your browser, which are not transmitted to us.</p>
    ${rows(row('halowing-heart', 'Stores your favourite selection. Retained until removed or cleared.'), row('anenoid-consent', 'Stores your consent preference. Retained until changed or cleared.'))}
    <h3>Analytics</h3>
    <p>Analytics are not currently in use. If introduced, they will be enabled only for visitors who select “Allow analytics”.</p>
    <h3>Third-party services</h3>
    <p>This page does not load third-party trackers, fonts or scripts. Linked websites are governed by their own policies.</p>
    <h3>Manage your preference</h3>
    <p class="now" id="consentNow"></p>
    <div class="pick"><button type="button" data-consent="essential">Essential only</button><button type="button" data-consent="counts">Allow analytics</button><button type="button" id="forget">Clear stored data</button></div>
    <p role="status" id="forgot"></p>` },
  { id: 'data', name: 'Your data', title: 'Manage your personal data', body: `
    <p>Submit a request using the email address you registered. Requests are free of charge and no reason is required.</p>
    <form id="dataForm" novalidate>
      <fieldset><legend>Request type</legend>
        <label><input type="radio" name="want" value="delete" checked> Delete my data</label>
        <label><input type="radio" name="want" value="stop"> Unsubscribe from emails</label>
        <label><input type="radio" name="want" value="see"> Access my data</label>
        <label><input type="radio" name="want" value="correct"> Correct my data</label></fieldset>
      <label for="dataEmail">Registered email address</label>
      <input id="dataEmail" type="email" autocomplete="email" required aria-describedby="dataSent">
      <button type="submit">Send request</button>
      <p role="status" id="dataSent"></p>
    </form>
    <p>Deletion requests are completed within 30 days, unless retention is required by law.</p>` },
  { id: 'business', name: 'Business details', title: 'Business details and grievances', body: `
    ${rows(row('Business name', '<b>Anenoid</b>'), row('Industry', 'Connected home appliances'), row('First product', 'HaloWing 1200 ceiling fan'), row('Market', 'India, from March 2027'))}
    <h3>Contact</h3>${contact}
    <h3>Grievance redressal</h3>
    <p>Once sales open, complaints will be acknowledged within 48 hours and resolved within one month. You may also contact the National Consumer Helpline on <a href="tel:1915">1915</a> or at <a href="https://consumerhelpline.gov.in">consumerhelpline.gov.in</a>.</p>
    <h3>Fonts, images and software</h3>
    <ul><li>Inter and Sora fonts, SIL Open Font License 1.1</li><li>three.js, MIT License</li><li>Dog based on “Shiba Inu” by Quaternius, CC0 1.0</li></ul>` }];

const $ = (s) => document.querySelector(s), box = $('#policy'), body = $('#policyBody'), tabs = $('#policyTabs');
const store = { get: () => { try { return localStorage.getItem('anenoid-consent'); } catch { return null; } }, set: (v) => { try { localStorage.setItem('anenoid-consent', v); } catch {} } };
POLICIES.forEach((p) => { const a = document.createElement('button'); a.type = 'button'; a.textContent = p.name; a.dataset.policy = p.id; tabs.append(a); });
function show(id) {
  const p = POLICIES.find((x) => x.id === id); if (!p) return;
  body.innerHTML = `<h2 id="policyTitle" tabindex="-1">${p.title}</h2><p class="date">Updated 1 January 2027</p>${p.body}`;
  [...tabs.children].forEach((t) => { if (t.dataset.policy === id) { t.setAttribute('aria-current', 'page'); t.scrollIntoView({ block: 'nearest', inline: 'center' }); } else t.removeAttribute('aria-current'); });
  if (!box.open) box.showModal(); box.scrollTop = 0; $('#policyTitle').focus({ preventScroll: true }); tell();
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-policy]'), pick = e.target.closest('[data-consent]');
  if (link) { e.preventDefault(); show(link.dataset.policy); }
  if (pick) { store.set(pick.dataset.consent); banner(false); tell(); }
  if (e.target.id === 'forget') { try { localStorage.removeItem('anenoid-consent'); localStorage.removeItem('halowing-heart'); } catch {} $('#heart').setAttribute('aria-pressed', 'false'); tell(); $('#forgot').textContent = 'Stored data has been cleared.'; banner(true); }
  if (e.target === box || e.target.closest('#policyClose')) box.close();
});
function tell() { const n = $('#consentNow'); if (n) n.textContent = { essential: 'Current preference: Essential only.', counts: 'Current preference: Allow analytics.' }[store.get()] || 'No preference selected.'; }
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'dataForm') return; e.preventDefault();
  const m = $('#dataEmail'), ok = /^\S+@\S+\.\S{2,}$/.test(m.value.trim()); m.toggleAttribute('aria-invalid', false); if (!ok) { m.setAttribute('aria-invalid', 'true'); m.focus(); }
  $('#dataSent').textContent = ok ? 'Preview only: your request was not sent.' : 'Please enter a complete email address.';
});
/* The cookie choice takes its own strip of the screen, so it never covers words */
const bar = $('#cookie');
function banner(on) { bar.hidden = !on; document.documentElement.style.setProperty('--cb', on ? bar.offsetHeight + 'px' : '0px'); dispatchEvent(new Event('strip')); }
banner(!store.get()); addEventListener('resize', () => { if (!bar.hidden) banner(true); }); document.fonts?.ready.then(() => { if (!bar.hidden) banner(true); });
if (POLICIES.some((p) => '#' + p.id === location.hash)) show(location.hash.slice(1));
}
