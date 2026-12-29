# AirBlades website: launch guide

The site is built and works today in **reservation mode**: visitors choose finishes, fill a bag and reserve
(no payment). Everything below is what the business supplies to switch on sales. Almost all of it is one file:
`site.config.ts`. Values left `null` show "to be announced" on the site; nothing is ever invented.

## 1. Before any fan is sold (legal gates)

| Gate | Why | Where it goes |
|---|---|---|
| **BIS licence** (ISI mark, IS 374:2019) | Ceiling fans are under a Quality Control Order: selling without it is unlawful | `SPECS_TBC.bis` |
| **BEE star label** | Mandatory for ceiling fans (incl. BLDC); must be shown online | `SPECS_TBC.beeStar`, `SPECS_TBC.beeLabelImage` (put the image in `public/img/`) |
| **Rated power, air delivery, speed, supply** | From the BEE/BIS test reports | `SPECS_TBC.powerWatts`, `airDeliveryCmm`, `rpm`, `voltage`, `weightKg` |
| **Legal entity, address, GSTIN** | Consumer Protection (E-Commerce) Rules 2020; GST for inter-state sales | `COMPANY.legalName`, `address`, `gstin`, `cin` |
| **Manufacturer / packer, country of origin** | Legal Metrology rule 6(10): shown on the listing | `COMPANY.manufacturer`, `packerOrImporter`, `countryOfOrigin` |
| **Consumer care + grievance officer** | Named officer; acknowledge in 48 h, resolve within a month | `COMPANY.email`, `phone`, `hours`, `grievance.*`, `POLICY.grievanceDesignation` |
| **MRP (incl. all taxes) and price** | Shown with "MRP incl. of all taxes" | `COMMERCE.mrp`, `COMMERCE.price` (or `pricePerFinish`) |
| **Warranty and policy terms** | Shown before purchase | `SPECS_TBC.warrantyYears`, `motorWarrantyYears`, all of `POLICY` |
| **Lawyer review** of `content/legal/*.md` | The policies are drafted to Indian rules but are not legal advice | edit the Markdown; `<!-- CLIENT -->` notes mark review points |
| **Dark-pattern self-audit** (from 1 Jan 2027) | Yearly self-audit certificate to be displayed | add a page under `content/legal/` and a footer link |

## 2. Forms (works now, better with a key)

Contact, interest and reservation forms send email through **Web3Forms** (free, no server):
1. Create an access key at web3forms.com with the real inbox.
2. Put it in `FORMS.web3formsKey`, and the real inbox in `COMPANY.email` (the current `hello@airblades.example` never delivers).

Without a key the forms open the visitor's own mail app with the message filled in.

## 3. Taking payment

Recommended: **Shopify (Basic plan) as the checkout behind this site.** Shopify brings UPI, cards, EMI, cash on delivery,
GST invoices, order emails, stock and Shiprocket shipping; we run no server.
1. Create the store; add one product "HaloWing 1200" with eight variants (one per finish), prices and stock.
2. Install the Headless (or Storefront API) channel; copy the **public Storefront access token**.
3. In `site.config.ts`: `COMMERCE.provider = 'shopify'`, `shopify.storeDomain`, `shopify.storefrontToken`,
   `shopify.variantIds` (numeric variant id per finish id), `price`/`mrp`, then `COMMERCE.mode = 'live'`.
4. In Shopify, set the checkout's return link to `https://<site>/order/thank-you/`.

Simpler fallback: a **Razorpay Payment Page** with one quantity field per finish: `provider = 'razorpay-page'`,
`razorpay.paymentPageUrl`, `mode = 'live'`.

Delivery estimates on the product page: set `COMMERCE.delivery` (e.g. `{ metro: '3 to 5 days', rest: '5 to 8 days' }`)
and, if not all of India is served, `servedPincodePrefixes`.

## 4. Address and search

- **Custom domain (do this first).** On `github.io/airblades-website/`, search engines and AI crawlers ignore
  `robots.txt` and `llms.txt` (they only read them at a domain's root). Point a domain (e.g. airblades.in) at GitHub
  Pages, enable HTTPS, then set `SITE.url` to it and rebuild.
- Submit `sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools** (Bing also feeds Copilot and other AI search).
- Analytics (optional, loaded only after consent): `ANALYTICS.plausibleDomain` or `ANALYTICS.ga4`. With a cookie-free
  tool such as Plausible the cookie banner is not needed.
- Reviews: when real reviews exist, wire a provider and set `COMMERCE.reviews.enabled`. No rating markup before that.

## 5. Build and publish

```
npm install
npm run dev      # generates the pages, then serves http://localhost:5190
npm run build    # generates, type-checks and builds into dist/
```

Content lives in Markdown: `content/journal/` (articles), `content/support/`, `content/legal/`. Add an article by
adding a `.md` file with the same front matter as the others; it appears in the journal, sitemap, feed and llms.txt.

Publishing: copy `dist/` to the `gh-pages` branch (as today) or connect the repository to GitHub Pages / Cloudflare Pages.
