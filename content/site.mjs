/* Site settings: one place for the things a marketing team or the owner changes.
   Every page's title, description and canonical address is built from these and from content/pages.mjs. */

export const SITE = {
  name: 'Anenoid',
  product: 'HaloWing 1200',
  url: 'https://www.anenoid.com', // no trailing slash
  locale: 'en_IN',
  language: 'en',
  tagline: 'Integrated appliances for the connected home.',
  launch: 'March 2027',
  market: 'India',
  /* the public customer-care address: shown on Contact and Business details */
  email: 'info@anenoid.com',
  social: [], // e.g. 'https://www.instagram.com/anenoid/': added to the footer and to the Organization data

  /* Analytics. Left empty, nothing loads. With an ID, the tag loads only for visitors who choose "Allow analytics". */
  ga4: '', // e.g. 'G-XXXXXXXXXX'
  /* Google Search Console: put the verification token here (or verify by DNS, which needs no change). */
  googleVerification: '',
  bingVerification: '',
};

/* Business details the law asks for before collecting emails and taking orders (DPDP Act 2023,
   Consumer Protection (E-Commerce) Rules 2020). Each filled pair appears on /business-details/ and in the footer data.
   Leave a value empty ('') and its row is left out. Never put a guess here. */
export const BUSINESS = [
  ['Legal name', ''],
  ['Registered address', ''],
  ['Customer care', '<a href="mailto:info@anenoid.com">info@anenoid.com</a>'],
  ['Customer care phone', ''],
  ['Grievance officer', ''], // name and designation
  ['Grievance officer contact', ''],
  ['GSTIN', ''],
  ['Country of origin of HaloWing 1200', 'India'],
];

/* The main navigation and the footer columns. Paths are site paths with a trailing slash. */
export const NAV = [
  ['/halowing-1200/', 'HaloWing 1200'],
  ['/finishes/', 'Finishes'],
  ['/light/', 'Light'],
  ['/app/', 'The app'],
  ['/energy/', 'Energy'],
  ['/faq/', 'Questions'],
];

export const FOOTER = [
  ['Shop', [['/halowing-1200/', 'HaloWing 1200'], ['/finishes/', 'Finishes'], ['/#join', 'Reserve'], ['/halowing-1200/#specifications', 'Specifications']]],
  ['Discover', [['/light/', 'Light'], ['/remote/', 'Remote'], ['/app/', 'The app'], ['/miro/', 'Miro AI'], ['/energy/', 'Energy'], ['/about/', 'Vision and mission'], ['/journal/', 'Journal']]],
  ['Support', [['/support/', 'Help centre'], ['/faq/', 'Questions'], ['/warranty/', 'Warranty'], ['/contact/', 'Contact']]],
  ['Legal', [['/privacy/', 'Privacy policy'], ['/terms/', 'Terms and conditions'], ['/refunds/', 'Refund policy'], ['/cookies/', 'Cookie policy'], ['/your-data/', 'Delete my data'], ['/business-details/', 'Business details']]],
];
