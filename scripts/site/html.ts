/**
 * The shared shell of every page: head (meta, canonical, share tags, structured data), header,
 * mobile menu, bag drawer, footer and cookie notice. Pages hand in their body and metadata.
 */
import { SITE, COMPANY } from '../../site.config';
import { logo, logoLetters } from '../../src/brand/logo';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A page's place on the site: '/' or '/journal/some-post/' (always a trailing slash), or '/404.html'. */
export type Path = string;

/** A link from one page to another that works from any folder (GitHub Pages sub-path, custom domain, file preview). */
export function rel(from: Path, to: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(to)) return to;
  const depth = from.endsWith('.html') ? from.split('/').length - 2 : from.split('/').filter(Boolean).length;
  const up = depth ? '../'.repeat(depth) : './';
  const t = to.replace(/^\//, '');
  return t ? up + t : up;
}
export const abs = (to: string) => SITE.url + to.replace(/^\//, '');

export interface Crumb { name: string; path: Path }
export interface PageOpts {
  path: Path;
  title: string; // without the suffix
  description: string;
  body: string;
  /** licence credits for photographs on the page, shown in one footer line */
  credits?: string;
  /** JSON-LD objects (already without @context). */
  schema?: object[];
  crumbs?: Crumb[];
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  /** The page's browser module (default: the shared shell only). */
  entry?: string;
  /** Extra classes on <body>. */
  bodyClass?: string;
  /** Pages kept out of search (bag, checkout, thank-you). */
  noindex?: boolean;
  /** The home page keeps its own intro and fixed 3D canvas before the header. */
  beforeHeader?: string;
  /** The header's colour scheme: 'dark' (ivory text, default) or 'world' (home: follows the finish). */
  header?: 'dark' | 'world';
  /** Extra head tags (preloads). */
  head?: string;
  published?: string;
  modified?: string;
  fullTitle?: boolean;
}

const NAV: [string, string][] = [
  ['/halowing-1200/', 'HaloWing 1200'],
  ['/finishes/', 'Finishes'],
  ['/the-app/', 'The app'],
  ['/journal/', 'Journal'],
  ['/support/', 'Support'],
];

const icon = {
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16M4 15h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
};
export const ICON = icon;

/** the Anenoid wordmark, drawn from the owner's logo */
export const wordmark = logo('logo');

function header(o: PageOpts): string {
  const r = (p: string) => rel(o.path, p);
  const links = NAV.map(([p, t]) => `<a href="${r(p)}"${o.path.startsWith(p) ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<header class="nav${o.header === 'world' ? ' nav-world' : ''}" id="nav">
  <a class="wm" href="${r('/')}" aria-label="Anenoid home">${wordmark}</a>
  <nav class="nav-links" aria-label="Main">${links}</nav>
  <div class="nav-acts">
    <a class="nav-buy" href="${r('/halowing-1200/')}">Reserve</a>
    <button class="bag-btn" type="button" id="bagBtn" aria-controls="bag" aria-expanded="false" aria-label="Your bag, 0 items">${icon.bag}<b class="bag-count" id="bagCount" aria-hidden="true">0</b></button>
    <button class="menu-btn" type="button" id="menuBtn" aria-controls="menu" aria-expanded="false" aria-label="Open the menu">${icon.menu}</button>
  </div>
</header>
<div class="menu" id="menu" hidden>
  <div class="menu-in">
    <nav aria-label="Main, mobile">${NAV.map(([p, t], i) => `<a href="${r(p)}" style="--i:${i}">${t}</a>`).join('')}</nav>
    <div class="menu-foot">
      <a class="btn" href="${r('/halowing-1200/')}">Reserve HaloWing 1200</a>
      <p class="menu-small"><a href="${r('/contact/')}">Contact</a> · <a href="${r('/support/faq/')}">FAQ</a> · <a href="${r('/legal/shipping/')}">Delivery</a></p>
    </div>
  </div>
</div>
<aside class="bag" id="bag" aria-label="Your bag" hidden>
  <div class="bag-scrim" data-bag-close></div>
  <div class="bag-panel" role="dialog" aria-modal="true" aria-labelledby="bagTitle">
    <div class="bag-head"><h2 id="bagTitle">Your bag</h2><button type="button" class="icon-btn" data-bag-close aria-label="Close the bag">${icon.close}</button></div>
    <div class="bag-body" id="bagBody"></div>
    <div class="bag-foot" id="bagFoot"></div>
  </div>
</aside>`;
}

function footer(o: PageOpts): string {
  const r = (p: string) => rel(o.path, p);
  const col = (title: string, items: [string, string][]) =>
    `<nav aria-label="${title}"><p class="foot-k">${title}</p>${items.map(([p, t]) => `<a href="${r(p)}">${t}</a>`).join('')}</nav>`;
  const social = Object.entries(COMPANY.social).filter(([, v]) => v) as [string, string][];
  return `<footer class="footer lux" id="footer">
  <div class="wrap foot-head">
    <p class="foot-tag">${SITE.tagline}</p>
    <div class="foot-acts">
      ${closer(o) ? '' : `<a class="foot-cta magnetic" href="${o.path === '/halowing-1200/' ? '#buy' : r('/halowing-1200/') + '#buy'}"><span>Reserve HaloWing 1200</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>`}
      <a class="foot-top magnetic" href="#top" aria-label="Back to the top">${icon.up}</a>
    </div>
  </div>
  <a class="foot-field" href="${r('/')}" aria-label="Anenoid home" data-foot-field>${logoLetters()}</a>
  <div class="wrap">
    <div class="foot-news">
      <div><p class="foot-k">Letters from Anenoid</p><p class="foot-muted">Launch dates, new finishes and the occasional essay on air and light. A few times a year.</p></div>
      <form class="news" data-form="newsletter" novalidate>
        <label class="sr-only" for="newsEmail-${o.path.length}">Your email</label>
        <input id="newsEmail-${o.path.length}" name="email" type="email" autocomplete="email" placeholder="Your email" required>
        <button type="submit" class="news-btn" aria-label="Subscribe">${icon.arrow}</button>
        <p class="news-note" data-note>By subscribing you agree to our <a href="${r('/legal/privacy/')}">privacy notice</a>. Unsubscribe any time.</p>
      </form>
    </div>
    <div class="foot-cols">
      ${col('Shop', [['/halowing-1200/', 'HaloWing 1200'], ['/finishes/', 'The eight finishes'], ['/compare/', 'Compare'], ['/bag/', 'Your bag']])}
      ${col('Discover', [['/light/', 'Two rings of light'], ['/design/', 'Design and materials'], ['/the-app/', 'The app and Miro'], ['/journal/', 'Journal']])}
      ${col('Support', [['/support/', 'Help centre'], ['/support/faq/', 'FAQ'], ['/support/installation/', 'Installation'], ['/legal/warranty/', 'Warranty'], ['/contact/', 'Contact us']])}
      ${col('Company', [['/about/', 'About Anenoid'], ['/legal/shipping/', 'Shipping and delivery'], ['/legal/returns/', 'Returns and refunds'], ['/legal/grievance/', 'Grievance redressal']])}
    </div>
    <div class="foot-line">
      <span>© 2026 ${COMPANY.legalName ? esc(COMPANY.legalName) : 'Anenoid'}. Pictures are computer images of the 3D design; see a physical sample before you choose a finish.</span>${o.credits ? `<span class="foot-credit">${esc(o.credits)}</span>` : ''}
      <span class="foot-legal"><a href="${r('/legal/privacy/')}">Privacy</a><a href="${r('/legal/terms/')}">Terms</a><a href="${r('/legal/cookies/')}">Cookies</a><button type="button" data-cookie-open>Cookie settings</button>${social.map(([k, v]) => `<a href="${esc(v)}" rel="noopener" target="_blank">${k[0].toUpperCase() + k.slice(1)}</a>`).join('')}</span>
    </div>
  </div>
</footer>
<div class="cookie" id="cookie" role="region" aria-label="Cookie choices" hidden>
  <p>We use only what the site needs to work (your bag, your choices). With your permission we'd also count visits, anonymously, to improve the site. <a href="${r('/legal/cookies/')}">Cookie notice</a></p>
  <div class="cookie-acts"><button type="button" class="btn ghost sm" data-cookie="essential">Only essential</button><button type="button" class="btn sm" data-cookie="all">Allow analytics</button></div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

/** Pages that open with a page head get it on a band of the finish colour, as the home page opens (crumbs inside). */
function withBand(crumbs: string, body: string): string {
  const st = body.match(/^\s*(<section class="hero pstage"[\s\S]*?<\/section>)/);
  if (st) return st[1] + crumbs + body.slice(st[0].length);
  const m = body.match(/^\s*(<(header|section) class="page-head[^"]*"[^>]*>[\s\S]*?<\/\2>)/);
  if (!m) return crumbs + body;
  // the travelling fan hangs in the band's free right side, then rises away as the page scrolls
  return `<div class="band" data-fan="pitch:16 yaw:-16 spin:.28 light:.3" data-fan-slot="right:.4" data-fan-m="off" data-fan-leave>${crumbs}${m[1]}</div>` + body.slice(m[0].length);
}

/** The closing chapter on content pages: the world colour, the product's name set huge, one action. */
function closer(o: PageOpts): string {
  if (o.bodyClass?.includes('home') || /^\/(bag|checkout|order|legal|halowing-1200)\//.test(o.path) || o.path === '/404.html') return '';
  const r = (p: string) => rel(o.path, p);
  return `<section class="closer world" aria-labelledby="closerH">
  <div class="wrap closer-in">
    <h2 class="closer-giant" id="closerH" data-fan="s:1.35 pitch:15 yaw:-10 spin:.3 light:.35" data-fan-m="s:1.2 pitch:15 yaw:-10 spin:.3 light:.35">HaloWing <em>1200</em></h2>
    <div class="closer-row">
      <p class="closer-p">Choose the finish for your room. <em>Reserving costs nothing until you confirm the price.</em></p>
      <a class="pill" href="${r('/halowing-1200/')}"><span class="pill-t">Choose your finish</span><span class="pill-tag">8 finishes</span></a>
    </div>
  </div>
</section>`;
}

export function breadcrumbs(o: PageOpts): string {
  if (!o.crumbs?.length) return '';
  const all = [{ name: 'Home', path: '/' }, ...o.crumbs];
  return `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${all
    .map((c, i) => (i === all.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${rel(o.path, c.path)}">${esc(c.name)}</a></li>`))
    .join('')}</ol></nav>`;
}

export function layout(o: PageOpts): string {
  const title = o.fullTitle ? o.title : `${o.title} · ${SITE.titleSuffix}`;
  const canonical = abs(o.path === '/404.html' ? '404.html' : o.path);
  const og = abs(o.ogImage ?? SITE.ogImage);
  const schema: object[] = [...(o.schema ?? [])];
  if (o.crumbs?.length) {
    const all = [{ name: 'Home', path: '/' }, ...o.crumbs];
    schema.push({ '@type': 'BreadcrumbList', itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })) });
  }
  const ld = schema.length
    ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c')}</script>`
    : '';
  const r = (p: string) => rel(o.path, p);
  return `<!doctype html>
<html lang="${SITE.lang}" data-path="${o.path}" data-root="${r('/')}" data-page="${o.bodyClass?.includes('home') ? 'home' : 'sub'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(o.description)}">
${o.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en-IN" href="${canonical}">
<link rel="alternate" hreflang="x-default" href="${canonical}">
<meta name="theme-color" content="${SITE.themeColor}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:locale" content="en_IN">
<meta property="og:type" content="${o.ogType === 'article' ? 'article' : o.ogType === 'product' ? 'product' : 'website'}">
<meta property="og:title" content="${esc(o.fullTitle ? o.title : o.title + ' · ' + SITE.name)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${o.published ? `<meta property="article:published_time" content="${o.published}">` : ''}
${o.modified ? `<meta property="article:modified_time" content="${o.modified}">` : ''}
<link rel="icon" href="${r('/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r('/img/icon-180.png')}">
<link rel="manifest" href="${r('/manifest.webmanifest')}">
<link rel="alternate" type="application/rss+xml" title="Anenoid Journal" href="${abs('journal-feed.xml')}">
<link rel="preload" href="${r('/fonts/fraunces-latin-full-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r('/fonts/onest-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r('/fonts/anton-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r('/models/halowing-1200.glb')}" as="fetch" crossorigin data-fan-model>
${o.head ?? ''}
${ld}
<style>html{background:var(--ptc,#f5f2ef)}body{opacity:0;animation:ab-show 0s 3s forwards}@keyframes ab-show{to{opacity:1}}</style><noscript><style>body{opacity:1;animation:none}</style></noscript>
<script>(function(h){h.classList.add('js');try{var m=matchMedia('(prefers-reduced-motion: reduce)').matches,p=sessionStorage.getItem('ab-pt');if(m)return;if(p){h.style.setProperty('--ptc',JSON.parse(p)[0]);h.classList.add('pt-in');}else if(h.dataset.page==='sub'&&!sessionStorage.getItem('ab-intro')){h.classList.add('pt-in');}}catch(e){}})(document.documentElement);</script>
</head>
<body class="${o.bodyClass ?? 'sub'}">
<a class="skip" href="#main">Skip to content</a>
${o.beforeHeader ?? ''}
${header(o)}
<main id="main"${o.bodyClass?.includes('home') ? '' : ' class="sub-main"'}>
${withBand(breadcrumbs(o), o.body)}
${closer(o)}
</main>
${footer(o)}
<script type="module" src="${o.entry ?? '/src/shell/entry.ts'}"></script>
</body>
</html>
`;
}
