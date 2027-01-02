/* The policies: one source for the policy pages (/privacy/ and the rest) and the policy window on the home page.
   Change a term here and every policy updates. Links use real page paths; on the home page they open in the window. */
import { SITE, BUSINESS } from './site.mjs';

export const UPDATED = '2 January 2027';
export const TERMS = { damage: '10 days', process: '15 days', refund: '7–10 working days', keep: '12 months', register: '30 days', grievanceAck: '48 hours', grievanceFix: 'one month', deletion: '30 days' };

const row = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
const rows = (...r) => `<dl>${r.join('')}</dl>`;
const link = (id, text) => `<a href="/${PATHS[id]}/" data-policy="${id}">${text}</a>`;
const mail = `<a href="mailto:${SITE.email}">${SITE.email}</a>`;
const filled = BUSINESS.filter(([, v]) => v);
const COMPANY = ['Legal name', 'Registered address', 'GSTIN', 'Country of origin of HaloWing'];
const company = filled.filter(([t]) => COMPANY.includes(t)).map(([t, v]) => row(t, v));
const contact = rows(...filled.filter(([t]) => !COMPANY.includes(t)).map(([t, v]) => row(t, v)));

export const PATHS = { privacy: 'privacy', terms: 'terms', refunds: 'refunds', cookies: 'cookies', data: 'your-data', business: 'business-details' };

export const POLICIES = [
  { id: 'privacy', name: 'Privacy', title: 'Privacy policy', description: 'How Anenoid collects, uses, stores and deletes personal data on anenoid.com and in the Anenoid app, under the Digital Personal Data Protection Act, 2023.', body: `
    <p>We collect only the data we need, do not sell personal data, and delete it on request. This policy has been prepared with reference to the Digital Personal Data Protection Act, 2023.</p>
    <h3>Data we collect and why</h3>
    ${rows(
      row('Your email address', 'When you register for early access: to send pricing, availability and launch information for HaloWing.'),
      row('The finishes you choose', 'To record which fan finishes you are interested in.'),
      row('Your age confirmation and consent', 'A record that you confirmed you are 18 or older and agreed to receive launch emails, with the time you did so.'),
      row('Messages you send us', 'When you use the contact form: your name, email address, optional phone number and message, to reply to you.'),
      row('Requests about your data', 'When you ask to access, correct or delete your data, or to unsubscribe: your email address and the request, to complete it.'),
      row('Technical records', 'Our hosting provider logs your IP address and browser type for security and to prevent abuse.'))}
    <p>We do not request your address, location or payment details on this website.</p>
    <h3>Where your data is stored, and who processes it</h3>
    <p>Personal data is accessible only to Anenoid and to the service providers we engage to run this website, which process it on our behalf, under our instructions and for no other purpose:</p>
    ${rows(
      row('Data storage', 'Registrations, messages and requests are stored in a secure database hosted in Mumbai, India.'),
      row('Website hosting', 'This website and the forms you send are hosted and processed in Mumbai, India.'),
      row('Email delivery', 'A business email provider delivers our emails, including the notice we receive when you write to us.'))}
    <p>We do not share personal data with advertisers.</p>
    <h3>Location in the Anenoid app</h3>
    <p>Sharing your home’s location in the app is optional. AC Partner uses it only to look up the outdoor temperature in your area and suggest an AC setting and a fan speed. HaloWing does not measure the temperature of your room.</p>
    <ul><li><b>What we store:</b> only the approximate area of your home, never an exact address. You can choose it on a map, type your city or use your phone’s location. The app does not track your movements.</li><li><b>Who receives it:</b> a weather service receives approximate coordinates, without your name or contact details.</li><li><b>Your control:</b> you can update the location when you move, or remove it, at any time in the app’s settings. Without it, you choose the kind of day yourself.</li><li><b>Retention:</b> we keep the location until you remove it or delete your account.</li></ul>
    <h3>Your consent</h3>
    <p>We use your email address for launch emails only with your explicit consent. You may withdraw consent at any time through ${link('data', 'Your data')}, and every marketing email includes an unsubscribe link.</p>
    <h3>Retention</h3>
    <p>Registration data is retained for <b>${TERMS.keep}</b>, or until you request deletion, whichever is earlier. Messages are retained for as long as needed to answer them and for <b>${TERMS.keep}</b> after. Data is then deleted or anonymised, unless retention is required by law.</p>
    <h3>Your rights</h3>
    <p>You may request access to, correction of or deletion of your data, withdraw consent, or nominate a representative through ${link('data', 'Your data')}. If you are not satisfied with our response, you may file a complaint with the Data Protection Board of India.</p>
    <h3>Children</h3>
    <p>Registration is restricted to persons aged 18 or older. We do not knowingly collect children’s data and will delete any that we identify.</p>
    <h3>Security</h3>
    <p>Data travels over encrypted connections. Visitors to this website can add a registration or a message but cannot read, change or delete any stored data.</p>
    <h3>Data breaches</h3>
    <p>In the event of a personal data breach, we will notify affected individuals and the Data Protection Board as required by law.</p>
    <h3>Contact</h3><p>Anenoid is responsible for the personal data described in this policy. Write to ${mail} for any question or grievance about your data. See ${link('business', 'Business details')}.</p>` },
  { id: 'terms', name: 'Terms', title: 'Terms and conditions', description: 'Terms for early access registration, pricing, the HaloWing product, energy figures, the Anenoid app, Noid and the warranty.', body: `
    <h3>Early access</h3>
    <p>Registration for early access is free of charge. It does not constitute an order, requires no payment and may be withdrawn at any time. Applicants must be 18 or older.</p>
    <h3>Price and charges</h3>
    <p>Pricing will be announced at launch. The total price, with GST and any delivery or installation charges itemised, will be displayed before an order is placed. No items or charges will be added without your selection.</p>
    <h3>The product</h3>
    <p>Product images are computer-generated renders, and final colours and details may vary. Specifications are subject to change before launch. Final specifications will be displayed before an order is placed.</p>
    <h3>Energy figures</h3>
    <p>Energy savings are estimates. Actual savings depend on the appliances replaced, room conditions, climate and usage. Estimates exclude lighting.</p>
    <h3>The app and Noid</h3>
    <p>The Anenoid app will be available for Android and iPhone. Noid is an AI assistant and may produce inaccurate responses. It does not provide medical advice. Pet Mode is not a substitute for supervision of your pet.</p>
    <h3>Warranty</h3>
    <p>HaloWing includes a standard warranty of 2 years from delivery. An additional 1 year is available <b>only to customers who register the product within ${TERMS.register} of delivery</b>. Registration is free. Unregistered products are covered by the 2-year standard warranty. The warranty covers defects in materials and workmanship and is in addition to your statutory rights.</p>
    <h3>Intellectual property</h3>
    <p>The Anenoid name, images and text may not be used commercially without prior written permission.</p>
    <h3>Governing law</h3>
    <p>These terms are governed by the laws of India. They do not limit your rights under the Consumer Protection Act, 2019, including your right to approach the consumer commission where you reside.</p>` },
  { id: 'refunds', name: 'Refunds', title: 'Cancellation, returns and refund policy', description: 'Cancellation, returns, damaged or defective products, late delivery and refund timelines for HaloWing bought from Anenoid.', body: `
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
    <h3>Contact</h3><p>Write to ${mail}, quoting your order number. See ${link('business', 'Business details')}.</p>` },
  { id: 'cookies', name: 'Cookies', title: 'Cookie policy', description: 'anenoid.com uses no advertising or tracking cookies. What is stored in your browser, and how to change or clear it.', body: `
    <p>This website does not use advertising or tracking cookies. It stores two items locally in your browser, which are not transmitted to us.</p>
    ${rows(row('halowing-heart', 'Stores your favourite selection. Retained until removed or cleared.'), row('anenoid-consent', 'Stores your consent preference. Retained until changed or cleared.'))}
    <h3>Analytics</h3>
    <p>We count visits only for visitors who select “Allow analytics”. This counts page views, the country, device type and the page that sent you, and measures how fast pages load. It sets no cookies, does not identify you and is not used for advertising.</p>
    <h3>Forms</h3>
    <p>When you send a form, its contents are sent to us to be stored and answered, as described in the ${link('privacy', 'privacy policy')}. Sending a form sets no cookie.</p>
    <h3>Third-party services</h3>
    <p>This website does not load third-party trackers, fonts or scripts. Linked websites are governed by their own policies.</p>
    <h3>Manage your preference</h3>
    <p class="now" id="consentNow"></p>
    <div class="pick"><button type="button" data-consent="essential">Essential only</button><button type="button" data-consent="counts">Allow analytics</button><button type="button" id="forget">Clear stored data</button></div>
    <p role="status" id="forgot"></p>` },
  { id: 'data', name: 'Your data', title: 'Manage your personal data', description: 'Ask Anenoid to delete, correct or show your personal data, or unsubscribe from launch emails. Free of charge, no reason needed.', body: `
    <p>Submit a request using the email address you registered. Requests are free of charge and no reason is required.</p>
    <form id="dataForm" novalidate action="/api/submit/" method="post"><input type="hidden" name="kind" value="data">
      <fieldset><legend>Request type</legend>
        <label><input type="radio" name="want" value="delete" checked> Delete my data</label>
        <label><input type="radio" name="want" value="stop"> Unsubscribe from emails</label>
        <label><input type="radio" name="want" value="see"> Access my data</label>
        <label><input type="radio" name="want" value="correct"> Correct my data</label></fieldset>
      <label for="dataEmail">Registered email address</label>
      <input id="dataEmail" name="email" type="email" autocomplete="email" required aria-describedby="dataSent">
      <div class="trap" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>
      <button type="submit">Send request</button>
      <p role="status" id="dataSent"></p>
    </form>
    <p>Deletion requests are completed within ${TERMS.deletion}, unless retention is required by law. You can also write to ${mail}.</p>` },
  { id: 'business', name: 'Business details', title: 'Business details and grievances', description: 'Anenoid business details, customer care and grievance redressal, with the National Consumer Helpline.', body: `
    ${rows(row('Business name', '<b>Anenoid</b>'), row('Industry', 'Connected home appliances'), row('First product', 'HaloWing ceiling fan'), row('Market', `${SITE.market}, from ${SITE.launch}`), ...company)}
    <h3>Contact</h3>${contact}
    <h3>Grievance redressal</h3>
    <p>Write to ${mail} with your complaint. Complaints are acknowledged within ${TERMS.grievanceAck} and resolved within ${TERMS.grievanceFix}. You may also contact the National Consumer Helpline on <a href="tel:1915">1915</a> or at <a href="https://consumerhelpline.gov.in">consumerhelpline.gov.in</a>.</p>
    <h3>Fonts, images and software</h3>
    <ul><li>Inter and Sora fonts, SIL Open Font License 1.1</li><li>three.js, MIT License</li><li>Dog based on “Shiba Inu” by Quaternius, CC0 1.0</li></ul>` }];
