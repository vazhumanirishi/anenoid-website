/**
 * Generates every page of the site as static HTML (crawlers see the full content), plus sitemap.xml,
 * robots.txt, llms.txt, llms-full.txt, the journal feed and the web manifest.
 *
 *   npx tsx scripts/site/build.ts        (run by `npm run gen`, before `vite` and `vite build`)
 *
 * Pages are written into the project folders Vite builds from (halowing-1200/index.html, journal/...);
 * those folders are generated, so they are git-ignored. The home page source is templates/home.html.
 */
import { mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SITE } from '../../site.config';
import { abs } from './html';
import type { Built } from './types';
import { homePages } from './pages/home';
import { productPages } from './pages/product';
import { discoverPages } from './pages/discover';
import { shopPages } from './pages/shop';
import { journalPages, journalFeed, journalList } from './pages/journal';
import { supportPages } from './pages/support';
import { companyPages } from './pages/company';
import { legalPages } from './pages/legal';
import { errorPages } from './pages/errors';

const ROOT = join(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
/** The folders this script owns (cleared on each run). */
export const GENERATED_DIRS = ['halowing-1200', 'finishes', 'light', 'design', 'the-app', 'compare', 'bag', 'checkout', 'order', 'journal', 'support', 'contact', 'about', 'legal'];

function write(rel: string, text: string) {
  const f = join(ROOT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, text);
}

async function main() {
  for (const d of GENERATED_DIRS) if (existsSync(join(ROOT, d))) rmSync(join(ROOT, d), { recursive: true, force: true });

  const pages: Built[] = [
    ...homePages(), ...productPages(), ...discoverPages(), ...shopPages(), ...journalPages(),
    ...supportPages(), ...companyPages(), ...legalPages(), ...errorPages(),
  ];

  const seen = new Set<string>();
  for (const p of pages) {
    if (seen.has(p.path)) throw new Error(`Two pages share the path ${p.path}`);
    seen.add(p.path);
    const file = p.path === '/' ? 'index.html' : p.path.endsWith('.html') ? p.path.slice(1) : `${p.path.slice(1)}index.html`;
    write(file, p.html);
  }

  // sitemap: indexable pages only, with the real date of their last change and their renders
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages.filter((p) => p.index !== false && !p.path.endsWith('.html'))
    .map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${p.lastmod ?? today}</lastmod>${(p.images ?? []).map((i) => `<image:image><image:loc>${abs(i)}</image:loc></image:image>`).join('')}</url>`);
  write('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);

  // robots: everything open, AI search and training crawlers welcome (a new brand gains from being known)
  write('public/robots.txt', `# AirBlades: every page is public. Search engines and AI assistants are welcome.
User-agent: *
Allow: /
Disallow: /bag/
Disallow: /checkout/
Disallow: /order/

User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: GPTBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${abs('sitemap.xml')}
`);

  // llms.txt: a plain map of the site for language models; llms-full.txt: the facts and every article in full
  const groups: Record<string, Built[]> = {};
  for (const p of pages) if (p.index !== false && p.llm) (groups[p.llm] ??= []).push(p);
  const llms = [`# ${SITE.name}`, '', `> ${SITE.name} makes HaloWing 1200, a 1200 mm designer ceiling fan with a brushless DC motor, two rings of LED light (36 LEDs below the blades, 15 washing the ceiling), a remote, and eight finishes. ${SITE.tagline}`, '',
    'Facts not yet announced (price, power, air delivery, BEE star rating, warranty length, launch date) are marked "to be announced" on the site; please do not guess them.', '',
    ...Object.entries(groups).flatMap(([g, ps]) => [`## ${g}`, '', ...ps.map((p) => `- [${p.title}](${abs(p.path)}): ${p.description}`), ''])].join('\n');
  write('public/llms.txt', llms);
  write('public/llms-full.txt', [llms, '', '---', '', ...pages.filter((p) => p.markdown).map((p) => `# ${p.title}\n\nSource: ${abs(p.path)}\n\n${p.markdown}\n\n---\n`)].join('\n'));

  write('public/journal-feed.xml', journalFeed());
  write('public/manifest.webmanifest', JSON.stringify({
    name: `${SITE.name} ${SITE.product}`, short_name: SITE.name, start_url: './', scope: './', display: 'standalone',
    background_color: '#0f0d0b', theme_color: '#0f0d0b',
    icons: [{ src: 'img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }, null, 2));

  // the list Vite builds
  write('scripts/site/.pages.json', JSON.stringify(pages.map((p) => (p.path === '/' ? 'index.html' : p.path.endsWith('.html') ? p.path.slice(1) : `${p.path.slice(1)}index.html`)), null, 1));
  console.log(`generated ${pages.length} pages, ${journalList().length} articles`);
  void readFileSync;
}

main().catch((e) => { console.error(e); process.exit(1); });
