/**
 * Anenoid website: the one file the business edits before and after launch.
 *
 * Everything marked CLIENT is not known yet. While a value is null the site says so honestly
 * ("to be announced") or hides the line; it never invents a price, a rating or a certificate.
 * The page generator (scripts/site) and the browser code (src/shell) both read this file.
 */

export const SITE = {
  name: 'Anenoid',
  product: 'HaloWing 1200',
  tagline: 'The art of moving air.',
  /** The public address, with the trailing slash. Change when a custom domain is connected. */
  url: 'https://hariramhb.github.io/airblades-website/',
  locale: 'en-IN',
  lang: 'en',
  /** Used in titles: "Page · Anenoid". */
  titleSuffix: 'Anenoid',
  themeColor: '#0d0b0a',
  /** Default share image, relative to the site root. */
  ogImage: 'img/og/default.jpg',
};

/** The seller's details. Indian e-commerce rules require these on the site before taking orders. */
export const COMPANY = {
  brand: 'Anenoid',
  legalName: null as string | null, // CLIENT: registered company name
  address: null as string | null, // CLIENT: registered office address (shown on the legal and contact pages)
  gstin: null as string | null, // CLIENT
  cin: null as string | null, // CLIENT: if a company
  email: 'hello@anenoid.example', // CLIENT: replace with the real inbox (.example never delivers)
  phone: null as string | null, // CLIENT: consumer care number
  hours: null as string | null, // CLIENT: e.g. "Mon to Sat, 10:00 to 19:00 IST"
  countryOfOrigin: null as string | null, // CLIENT: e.g. "India"
  /** Legal Metrology (Packaged Commodities) Rules, rule 6(10): the declarations shown on the listing. */
  manufacturer: null as string | null, // CLIENT: name and address of the manufacturer
  packerOrImporter: null as string | null, // CLIENT: name and address of the packer / importer, if different
  /** Consumer Protection (E-Commerce) Rules 2020: a named grievance officer. */
  grievance: { name: null as string | null, email: null as string | null, phone: null as string | null },
  social: { instagram: null as string | null, youtube: null as string | null, linkedin: null as string | null, x: null as string | null },
};

/**
 * How the shop sells.
 *  - 'reserve': no price yet. The bag collects finishes and quantities, and checkout sends a reservation
 *    request (no payment). This is the honest mode until the price and payment links exist.
 *  - 'live': prices shown, checkout pays through the provider below.
 */
export const COMMERCE = {
  mode: 'reserve' as 'reserve' | 'live',
  currency: 'INR',
  /** CLIENT: price in rupees incl. GST, per finish (or one price for all). null = not announced. */
  price: null as number | null,
  mrp: null as number | null, // CLIENT: MRP incl. all taxes, required on the listing by Legal Metrology rules
  pricePerFinish: {} as Partial<Record<string, number>>,
  /**
   * CLIENT: who takes the payment (see docs/LAUNCH.md).
   *  - 'shopify' (recommended): the bag becomes a Shopify cart through the Storefront API and the visitor pays on
   *    Shopify's hosted checkout (UPI, cards, EMI, COD, GST invoices, shipping). No server of our own.
   *  - 'razorpay-page': one hosted Razorpay Payment Page with a quantity field per finish (simplest; no live cart).
   */
  provider: 'shopify' as 'shopify' | 'razorpay-page' | 'none',
  shopify: {
    storeDomain: null as string | null, // e.g. "anenoid.myshopify.com"
    storefrontToken: null as string | null, // the public Storefront API access token (safe in the browser)
    apiVersion: '2026-10',
    /** Shopify variant id (numeric) per finish id. */
    variantIds: {} as Partial<Record<string, string>>,
  },
  razorpay: {
    /** CLIENT: the hosted Payment Page that takes the order (finish quantities, address, GSTIN). */
    paymentPageUrl: null as string | null,
  },
  maxQty: 4,
  cod: null as boolean | null, // CLIENT
  emi: null as boolean | null, // CLIENT
  /** CLIENT: delivery promise per zone, shown after a pincode check. null hides the estimate. */
  delivery: null as null | { metro: string; rest: string },
  /** CLIENT: first digits of pincodes served at launch (e.g. ["56", "60", "11"]). Empty = all India. */
  servedPincodePrefixes: [] as string[],
  freeInstallation: null as boolean | null, // CLIENT
  /** Reviews stay hidden until real ones exist (no rating markup until then). */
  reviews: { enabled: false, provider: null as string | null },
};

/**
 * Policy terms used in the shipping, returns, warranty, privacy and grievance pages ({{name}} in content/legal).
 * CLIENT: fill each before sales open; null shows "to be announced". Have a lawyer review the policy pages.
 */
export const POLICY = {
  grievanceDesignation: null as string | null, // e.g. "Grievance Officer"
  courtCity: null as string | null, // jurisdiction for disputes, e.g. "Bengaluru"
  paymentMethods: null as string | null, // e.g. "UPI, cards, net banking, EMI and cash on delivery"
  installationPolicy: null as string | null, // e.g. "Free installation in serviced cities"
  serviceableRegions: null as string | null,
  dispatchDays: null as string | null, // e.g. "2 working days"
  deliveryDaysRange: null as string | null, // e.g. "3 to 7 working days"
  shippingFee: null as string | null, // e.g. "Free"
  damageReportHours: null as string | null, // e.g. "48"
  returnDays: null as string | null, // e.g. "7"
  returnShippingCost: null as string | null,
  exchangePolicy: null as string | null,
  refundDays: null as string | null, // e.g. "7 working days"
  ledWarrantyYears: null as string | null,
  serviceNetwork: null as string | null,
  serviceTurnaround: null as string | null,
  retentionEnquiryMonths: null as string | null, // e.g. "24"
};

/** Product facts that may change and are not yet known. null hides the row. */
export const SPECS_TBC = {
  warrantyYears: null as number | null, // CLIENT
  motorWarrantyYears: null as number | null, // CLIENT
  powerWatts: null as number | null, // CLIENT
  airDeliveryCmm: null as number | null, // CLIENT
  rpm: null as number | null, // CLIENT
  beeStar: null as number | null, // CLIENT: BEE star rating. The label is mandatory for ceiling fans and must be shown online.
  beeLabelImage: null as string | null, // CLIENT: path of the BEE label image, e.g. "img/bee-label.png"
  bis: null as string | null, // CLIENT: BIS licence number (CM/L-...) under IS 374:2019. Required before sale.
  voltage: null as string | null, // CLIENT: e.g. "220-240 V AC, 50 Hz"
  weightKg: null as number | null, // CLIENT
};

/**
 * Forms with no server of our own. Web3Forms (free) sends each submission to the inbox above.
 * CLIENT: create an access key at web3forms.com with the real inbox and put it here. Until then the
 * forms fall back to opening the visitor's mail app with the message filled in.
 */
export const FORMS = {
  web3formsKey: null as string | null,
  /** Supabase: reservations, messages and newsletter sign-ups are stored there. Set at build time
   *  (Vercel env VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). The anon key is public by design:
   *  row-level security lets visitors add rows and never read them. */
  supabaseUrl: (import.meta.env?.VITE_SUPABASE_URL as string | undefined) ?? null,
  supabaseKey: (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined) ?? null,
};

/** Privacy-friendly analytics, loaded only after consent. CLIENT: e.g. a Plausible or GA4 id. */
export const ANALYTICS = {
  plausibleDomain: null as string | null,
  ga4: null as string | null,
};
