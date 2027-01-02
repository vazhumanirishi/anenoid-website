/* Builds the website into dist/: the home page (the owner's design, with search tags added), every page in
   content/pages.mjs, the policy pages, journal posts from content/journal/*.md, a 404 page, sitemap.xml,
   robots.txt and llms.txt, and vercel.json (redirects and security headers).
   Run: node build.mjs    Check: node build.mjs --check (also fails on broken internal links) */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SITE, BUSINESS, NAV, FOOTER } from './content/site.mjs';
import { POLICIES, PATHS, UPDATED } from './content/policies.mjs';
import { PAGES, FAQ, REDIRECTS } from './content/pages.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const SRC = path.join(ROOT, 'site'), OUT = path.join(ROOT, 'dist');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => SITE.url + p;
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const today = new Date().toISOString().slice(0, 10);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

/* ---- assets: copied as they are; scripts and styles get a version so browsers can keep them for a year */
const version = {};
for (const f of fs.readdirSync(SRC)) {
  if (f === 'index.html') continue;
  const buf = fs.readFileSync(path.join(SRC, f));
  fs.writeFileSync(path.join(OUT, f), buf);
  if (/\.(js|css)$/.test(f)) version[f] = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
}
const v = (f) => `/${f}?v=${version[f]}`;

/* the policies as data for the home page's policy window */
const policyData = `window.POLICIES=${JSON.stringify(POLICIES.map(({ id, name, title, body }) => ({ id, name, title, body })))};`;
fs.writeFileSync(path.join(OUT, 'policies-data.js'), policyData);
version['policies-data.js'] = crypto.createHash('sha1').update(policyData).digest('hex').slice(0, 8);

/* the eight finishes, read from the home page's own script so they are worded once */
const siteJs = fs.readFileSync(path.join(SRC, 'site.js'), 'utf8');
const finishes = new Function('BK', 'WH', 'CH', 'return ' + siteJs.match(/const FINISHES = (\[[\s\S]*?\]);/)[1])(0, 0, 0)
  .map(({ id, name, parts, line, pairs }) => ({ id, name, parts, line, pairs }));

/* ---- journal posts: content/journal/<slug>.md with a small header (title, description, date, image) */
const posts = [];
const jdir = path.join(ROOT, 'content', 'journal');
for (const f of fs.existsSync(jdir) ? fs.readdirSync(jdir).filter((x) => x.endsWith('.md') && !x.startsWith('_') && x !== 'README.md') : []) {
  const raw = fs.readFileSync(path.join(jdir, f), 'utf8').replace(/\r/g, '');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`content/journal/${f}: start with a --- header (see README.md)`);
  const meta = Object.fromEntries(m[1].split('\n').filter(Boolean).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')]; }));
  for (const k of ['title', 'description', 'date']) if (!meta[k]) throw new Error(`content/journal/${f}: missing ${k}`);
  if (meta.draft === 'true') continue;
  posts.push({ ...meta, slug: f.replace(/\.md$/, ''), html: markdown(m[2]) });
}
posts.sort((a, b) => b.date.localeCompare(a.date));

function markdown(md) {
  const inline = (s) => esc(s).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return md.trim().split(/\n{2,}/).map((block) => {
    const h = block.match(/^(#{2,3}) (.+)$/); if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
    if (/^[-*] /m.test(block) && block.split('\n').every((l) => /^[-*] /.test(l))) return `<ul>${block.split('\n').map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (block.split('\n').every((l) => /^\d+\. /.test(l))) return `<ol class="num">${block.split('\n').map((l) => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (/^!\[/.test(block)) return inline(block);
    return `<p>${inline(block.replace(/\n/g, ' '))}</p>`;
  }).join('\n');
}

/* ---- shared parts */
const MARK = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8').match(/<svg width="0" height="0"[\s\S]*?<\/svg>/)[0];
const ORG = { '@type': 'Organization', '@id': abs('/#org'), name: SITE.name, url: abs('/'), logo: abs('/icon-512.png'), email: SITE.email, description: SITE.tagline, ...(SITE.social.length ? { sameAs: SITE.social } : {}) };
const legalName = BUSINESS.find(([k]) => k === 'Legal name')?.[1]; if (legalName) ORG.legalName = legalName;
const PRODUCT = { '@type': 'Product', '@id': abs('/halowing/#product'), name: 'HaloWing', brand: { '@type': 'Brand', name: SITE.name }, manufacturer: { '@id': abs('/#org') }, category: 'Ceiling fan', image: [abs('/og.jpg'), abs('/still-hero.webp')], description: 'A smart ceiling fan with an intelligent BLDC motor, ARGB ceiling and ring lighting, a five-key remote and one intelligent app, in eight finishes.', url: abs('/halowing/'), color: finishes.map((f) => f.name).join(', '), additionalProperty: [{ '@type': 'PropertyValue', name: 'Blade sweep', value: '1200', unitCode: 'MMT' }, { '@type': 'PropertyValue', name: 'Motor', value: 'BLDC' }, { '@type': 'PropertyValue', name: 'Warranty', value: '2 years, plus 1 year on registration' }] };

function head({ title, description, path: p, image = '/og.jpg', type = 'website', noindex = false, schema = [] }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(p)}">
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index,follow,max-image-preview:large">'}
<meta name="theme-color" content="#0B0B0C">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:locale" content="${SITE.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(p)}">
<meta property="og:image" content="${abs(image)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
${SITE.googleVerification ? `<meta name="google-site-verification" content="${esc(SITE.googleVerification)}">\n` : ''}${SITE.bingVerification ? `<meta name="msvalidate.01" content="${esc(SITE.bingVerification)}">\n` : ''}${SITE.ga4 ? `<meta name="anenoid-ga4" content="${esc(SITE.ga4)}">\n` : ''}${schema.length ? json({ '@context': 'https://schema.org', '@graph': schema }) : ''}`;
}

const footerNav = (policyWindow) => FOOTER.map(([h, links]) => `<nav aria-label="${h}"><b>${h}</b>${links.filter(([p]) => p !== '/journal/' || posts.length).map(([p, t]) => {
  const pol = Object.entries(PATHS).find(([, s]) => p === `/${s}/`);
  return `<a href="${p}"${policyWindow && pol ? ` data-policy="${pol[0]}"` : ''}>${t}</a>`;
}).join('')}</nav>`).join('');

const menu = `<nav id="menu" aria-label="Menu" hidden>${[['/', 'Home'], ...NAV, ['/about/', 'About'], ['/support/', 'Help centre'], ['/contact/', 'Contact']].map(([p, t]) => `<a href="${p}">${t}</a>`).join('')}<a class="cta" href="/#join">Reserve now</a></nav>`;
const menuButton = `<button type="button" id="menuButton" aria-label="Menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M4 8h16M4 16h16"/><path class="x" d="M6 6l12 12M18 6L6 18"/></svg></button>`;
const basket = `<a class="basket" href="/#join" aria-label="Reserve"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11a1.6 1.6 0 0 1-1.6 1.4H7.8A1.6 1.6 0 0 1 6.200 19zM8.500 8V7a3.500 3.500 0 0 1 7 0v1"/></svg></a>`;
const cookie = `<section id="cookie" aria-label="Cookie choice" hidden>
  <p>We store your favourite and this preference in your browser only. With your consent, we may measure visits in future. <a href="/cookies/">Cookie policy</a></p>
  <div><button type="button" data-consent="essential">Essential only</button><button type="button" data-consent="counts">Allow analytics</button></div>
</section>`;
const footer = (policyWindow) => `<footer data-bar="dark">
  <div class="photo"><img decoding="async" src="/fan-side-lit.jpg" alt="HaloWing glowing in a dark room" loading="lazy" width="2560" height="1440"></div>
  <div class="wrap"><div class="sign"><svg class="big" role="img" aria-label="Anenoid"><use href="#mark"/></svg><p>${SITE.tagline}<br>Launching in ${SITE.market}, ${SITE.launch}.</p></div>${footerNav(policyWindow)}<small>© 2027 Anenoid. Product images are computer-generated renders. Final products may vary.</small></div>
</footer>`;

function crumbs(trail) {
  const list = [['/', 'Home'], ...trail];
  return { html: `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map(([p, t], i) => `<li>${i === list.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${p}">${esc(t)}</a>`}</li>`).join('')}</ol></nav>`,
    schema: { '@type': 'BreadcrumbList', itemListElement: list.map(([p, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: abs(p) })) } };
}

function page({ path: p, title, description, body, schema = [], noindex = false, image, type }) {
  const current = (href) => (p === href || (href !== '/' && p.startsWith(href)) ? ' aria-current="page"' : '');
  return `<!DOCTYPE html>
<html lang="${SITE.language}">
<head>
${head({ title, description, path: p, schema, noindex, image, type })}
<link rel="preload" href="/sora.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('site.css')}">
<link rel="stylesheet" href="${v('pages.css')}">
</head>
<body class="page">
<a class="skip" href="#main">Skip to content</a>
${MARK}
<header id="bar">
  <a class="logo" href="/" aria-label="Anenoid home"><svg aria-hidden="true"><use href="#mark"/></svg></a>
  <nav aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${current(h)}>${t}</a>`).join('')}</nav>
  <div class="tools"><a id="book" href="/#join">Reserve now</a>${basket}${menuButton}</div>
</header>
${menu}
<main id="main">
${body}
</main>
${footer(false)}
${cookie}
<script src="${v('common.js')}" defer></script>
<script src="${v('page.js')}" defer></script>
</body>
</html>
`;
}

const written = [];
function write(p, html, { sitemap = true, priority = 0.7 } = {}) {
  const file = p.endsWith('/') ? path.join(OUT, p, 'index.html') : path.join(OUT, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (sitemap) written.push({ p, priority });
}

/* ---- home: the owner's page, untouched in look; search tags, real links and working forms added */
{
  let h = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  const title = 'HaloWing smart ceiling fan with light | Anenoid';
  const description = 'HaloWing by Anenoid: a smart ceiling fan with an intelligent BLDC motor, ARGB ceiling and ring lights, a five-key remote and one app, in eight finishes.';
  const top = h.indexOf('<head>') + 6, end = h.indexOf('</head>');
  h = h.slice(0, top) + '\n' + head({ title, description, path: '/', schema: [ORG, { '@type': 'WebSite', '@id': abs('/#site'), name: SITE.name, url: abs('/'), publisher: { '@id': abs('/#org') }, inLanguage: 'en-IN' }, PRODUCT] })
    + `\n<link rel="preload" href="/sora.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="${v('site.css')}">\n<noscript><style>#splash{display:none}html.booting body{overflow:auto}html.boot-hide body>*{content-visibility:visible!important}</style></noscript>\n<link rel="stylesheet" href="${v('pages.css')}">\n` + h.slice(end);
  // links to the policies open the policy window here, and are real pages for everyone else
  h = h.replace(/href="#(privacy|terms|refunds|cookies|data|business)" data-policy="(\w+)"/g, (_, a, id) => `href="/${PATHS[id]}/" data-policy="${id}"`);
  h = h.replace(/<nav aria-label="Shop">[\s\S]*?<\/nav><small>/, footerNav(true) + '<small>');
  h = h.replace('<div class="tools">', '<div class="tools">').replace(/(<b id="count">0<\/b><\/a>)<\/div>/, `$1${menuButton}</div>`);
  h = h.replace('</header>', '</header>\n' + menu);
  h = h.replace('<form id="form" novalidate>', '<form id="form" novalidate action="/api/submit/" method="post"><input type="hidden" name="kind" value="register">')
    .replace('<input id="email" type="email" required', '<input id="email" name="email" type="email" required')
    .replace('<input type="checkbox" id="adult" required>', '<input type="checkbox" id="adult" name="adult" required>')
    .replace('<input type="checkbox" id="agree" required>', '<input type="checkbox" id="agree" name="agree" required>')
    .replace('<button type="submit" id="send">', '<div class="trap" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></div>\n      <button type="submit" id="send">');
  h = h.replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, f) => `<script src="${v(f)}"></script>`)
    .replace(`<script src="${v('policies.js')}"></script>`, `<script src="${v('common.js')}"></script>\n<script src="${v('policies-data.js')}"></script>\n<script src="${v('policies.js')}"></script>`);
  // the page's scripts run after the splash is on screen (site/boot.js); the browser fetches them meanwhile
  const scripts = [...h.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1].replace(/^(?!\/)/, '/'));
  h = h.replace(/(?:<script src="[^"]+"><\/script>\n?)+/, `<script src="${v('boot.js')}" data-load="${scripts.join(' ')}"></script>\n`);
  h = h.replace('</head>', scripts.map((f) => `<link rel="preload" href="${f}" as="script">`).join('\n') + '\n</head>');
  h = h.replace(/src="([\w-]+\.(?:webp|jpg|png))"/g, 'src="/$1"');
  write('/', h, { priority: 1 });
}

/* ---- the pages */
for (const pg of PAGES) {
  const c = crumbs([[pg.path, pg.nav]]);
  const schema = [ORG, c.schema, { '@type': 'WebPage', '@id': abs(pg.path), url: abs(pg.path), name: pg.title, description: pg.description, isPartOf: { '@id': abs('/#site') }, inLanguage: 'en-IN' }];
  if (pg.product) schema.push(PRODUCT);
  if (pg.faq) schema.push({ '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  if (pg.contact) schema.push({ '@type': 'ContactPage', url: abs(pg.path), about: { '@id': abs('/#org') } });
  const hero = `<section class="page-hero${pg.hero ? '' : ' solo'}"><div>${c.html}<h1>${pg.h1}</h1>${pg.lede ? `<p class="lede">${pg.lede}</p>` : ''}${pg.product ? '<p class="go"><a class="cta" href="/#join">Reserve now</a></p>' : ''}</div>${pg.hero ? `<img src="/${pg.hero[0]}" alt="${esc(pg.hero[1])}" width="1600" height="900" fetchpriority="high" decoding="async">` : ''}</section>`;
  write(pg.path, page({ path: pg.path, title: pg.title, description: pg.description, schema, body: hero + pg.body({ finishes }).join('\n') }), { priority: pg.product ? 0.9 : 0.8 });
}

/* ---- the policies, one page each */
for (const pol of POLICIES) {
  const p = `/${PATHS[pol.id]}/`, c = crumbs([[p, pol.title]]);
  const tabs = `<nav class="policy-tabs" aria-label="Policies">${POLICIES.map((x) => `<a href="/${PATHS[x.id]}/"${x.id === pol.id ? ' aria-current="page"' : ''}>${x.name}</a>`).join('')}</nav>`;
  const body = `<div class="policy-wrap">${tabs}<article id="policyBody">${c.html}<h1>${pol.title}</h1><p class="date">Updated ${UPDATED}</p>${pol.body.replace(/ data-policy="\w+"/g, '').replace(/<h3>/g, '<h2>').replace(/<\/h3>/g, '</h2>')}</article></div>`;
  write(p, page({ path: p, title: `${pol.title} | Anenoid`, description: pol.description, schema: [ORG, c.schema], body }), { priority: 0.3 });
}

/* ---- journal */
if (posts.length) {
  const c = crumbs([['/journal/', 'Journal']]);
  write('/journal/', page({ path: '/journal/', title: 'Journal: ceiling fans, light and the connected home | Anenoid', description: 'Guides and notes from Anenoid on ceiling fans, energy, light and the connected home.', schema: [ORG, c.schema],
    body: `<section class="page-hero solo"><div>${c.html}<h1>Journal</h1><p class="lede">Guides and notes on ceiling fans, light and the connected home.</p></div></section><section class="flat"><div class="wrap"><div class="posts">${posts.map((x) => `<a href="/journal/${x.slug}/">${x.image ? `<img src="${esc(x.image)}" alt="" width="1600" height="900" loading="lazy">` : ''}<b>${esc(x.title)}</b><span>${esc(x.description)}</span></a>`).join('')}</div></div></section>` }), { priority: 0.6 });
  for (const x of posts) {
    const p = `/journal/${x.slug}/`, cc = crumbs([['/journal/', 'Journal'], [p, x.title]]);
    const schema = [ORG, cc.schema, { '@type': 'Article', headline: x.title, description: x.description, datePublished: x.date, dateModified: x.updated || x.date, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@id': abs('/#org') }, image: x.image ? abs(x.image) : abs('/og.jpg'), mainEntityOfPage: abs(p) }];
    write(p, page({ path: p, title: `${x.title} | Anenoid`, description: x.description, schema, type: 'article', image: x.image || '/og.jpg', body: `<section class="page-hero solo"><div>${cc.html}<h1>${esc(x.title)}</h1><p class="lede">${esc(x.description)}</p></div></section><section class="flat"><div class="wrap"><article class="article"><time datetime="${x.date}">${new Date(x.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</time>${x.html}</article></div></section>` }), { priority: 0.6 });
  }
}

/* ---- thank-you (for visitors without JavaScript) and not found */
write('/thanks/', page({ path: '/thanks/', title: 'Thank you | Anenoid', description: 'Your details were received.', noindex: true, body: `<section class="center"><h1>Thank you</h1><p>Your details were received. We will write when pricing and availability are announced.</p><div class="row"><a class="cta" href="/">Back to HaloWing</a></div></section>` }), { sitemap: false });
write('/404.html', page({ path: '/404.html', title: 'Page not found | Anenoid', description: 'This page does not exist.', noindex: true, body: `<section class="center"><h1>Page not found</h1><p>This page does not exist, or it has moved.</p><div class="row"><a class="cta" href="/">Go to the home page</a><a class="cta" href="/faq/" style="background:none;color:var(--ink);border:1px solid #8E8C88">Questions and answers</a></div></section>` }), { sitemap: false });

/* ---- sitemap, robots, llms.txt, manifest */
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map(({ p, priority }) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${priority.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `# Search engines and AI assistants are welcome to read this site.\nUser-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /thanks/\n\nSitemap: ${abs('/sitemap.xml')}\n`);
fs.writeFileSync(path.join(OUT, 'llms.txt'), `# Anenoid\n\n> ${SITE.tagline} Anenoid's first product is HaloWing, a smart ceiling fan with an intelligent BLDC motor, an ARGB ceiling light and ring light, a five-key remote and the Anenoid app, in eight finishes. It launches in ${SITE.market} in ${SITE.launch}.\n\n## Product\n${PAGES.filter((x) => !['/contact/', '/support/'].includes(x.path)).map((x) => `- [${x.nav}](${abs(x.path)}): ${x.description}`).join('\n')}\n\n## Key facts\n${FAQ.map(([q, a]) => `- ${q} ${a}`).join('\n')}\n\n## Policies\n${POLICIES.map((x) => `- [${x.title}](${abs(`/${PATHS[x.id]}/`)})`).join('\n')}\n\n## Contact\n- Email: ${SITE.email}\n- [Contact page](${abs('/contact/')})\n`);
fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({ name: 'Anenoid', short_name: 'Anenoid', start_url: '/', display: 'browser', background_color: '#0B0B0C', theme_color: '#0B0B0C', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));

/* ---- vercel.json: redirects from the old site, security headers, caching */
const csp = ["default-src 'self'", `script-src 'self'${SITE.ga4 ? ' https://www.googletagmanager.com' : ''}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", `connect-src 'self'${SITE.ga4 ? ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com' : ''}`, "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'", 'upgrade-insecure-requests'].join('; ');
const vercel = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  framework: null, installCommand: 'npm install --omit=dev', buildCommand: 'node build.mjs', outputDirectory: 'dist',
  cleanUrls: true, trailingSlash: true,
  regions: ['bom1'],
  functions: { 'api/submit.js': { maxDuration: 10 } },
  redirects: [
    ...REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true })),
    ...(posts.length ? [] : [{ source: '/journal/(.*)', destination: '/', permanent: false }]),
    { source: '/halowing-1200/light/', destination: '/light/', permanent: true },
  ],
  headers: [
    { source: '/(.*)', headers: [
      { key: 'Content-Security-Policy', value: csp },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' }] },
    { source: '/(.*)\\.(js|css)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/(.*)\\.(webp|jpg|png|svg|woff2)', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }] },
    { source: '/api/(.*)', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex' }] },
  ],
};
const vj = JSON.stringify(vercel, null, 2) + '\n', vpath = path.join(ROOT, 'vercel.json');
if (!fs.existsSync(vpath) || fs.readFileSync(vpath, 'utf8') !== vj) { fs.writeFileSync(vpath, vj); console.log('vercel.json updated: commit it.'); }

/* ---- check: every internal link and picture points at something that exists */
if (process.argv.includes('--check')) {
  const bad = [];
  const exists = (u) => { const p = u.split(/[?#]/)[0]; if (!p || p === '/') return true; const f = path.join(OUT, p); return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html'))); };
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  for (const f of walk(OUT)) {
    const html = fs.readFileSync(f, 'utf8');
    for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!u.startsWith('/api/') && !exists(u)) bad.push(`${path.relative(OUT, f)} → ${u}`);
    const t = html.match(/<title>([^<]*)<\/title>/)?.[1] || '', d = html.match(/name="description" content="([^"]*)"/)?.[1] || '';
    if (!html.includes('noindex') && (t.length > 65 || d.length > 165 || !d)) bad.push(`${path.relative(OUT, f)}: title ${t.length} / description ${d.length} characters`);
    if ((html.match(/<h1[\s>]/g) || []).length !== 1) bad.push(`${path.relative(OUT, f)}: needs exactly one h1`);
  }
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log('links, titles and headings ok');
}
console.log(`built ${written.length} pages${posts.length ? `, ${posts.length} journal posts` : ''} into dist/`);
