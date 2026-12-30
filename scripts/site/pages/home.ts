/** The home page: the finish-by-finish 3D story (templates/home.html), inside the shared shell. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { layout, abs, esc, wordmark } from '../html';
import { logoLetters } from '../../../src/brand/logo';
import type { Built } from '../types';
import { SITE, COMPANY } from '../../../site.config';
import { ROOT } from '../md';
import { journalList } from './journal';
import { FINISHES } from '../../../src/data';

export function homePages(): Built[] {
  const t = readFileSync(join(ROOT, 'templates/home.html'), 'utf8');
  const pre = t.slice(t.indexOf('<!--PRE-->') + 10, t.indexOf('<!--/PRE-->')).replace('<!--LOGO-->', logoLetters('il'));
  let body = t.slice(t.indexOf('<!--/PRE-->') + 11);
  const latest = journalList().slice(0, 3);
  body = body.replace('<!--JOURNAL-->', latest.length ? `<div class="reg-journal"><p class="foot-k">From the journal</p>${latest.map((a) => `<a href="journal/${a.slug}/">${esc(a.title)}</a>`).join('')}</div>` : '');

  const org = {
    '@type': 'Organization', '@id': abs('/#org'), name: COMPANY.legalName ?? 'Anenoid', alternateName: 'Anenoid', url: SITE.url,
    logo: { '@type': 'ImageObject', url: abs('img/icon-512.png'), width: 512, height: 512 }, email: COMPANY.email,
    ...(COMPANY.phone ? { telephone: COMPANY.phone } : {}),
    ...(COMPANY.address ? { address: { '@type': 'PostalAddress', streetAddress: COMPANY.address, addressCountry: 'IN' } } : {}),
    sameAs: Object.values(COMPANY.social).filter(Boolean),
    slogan: SITE.tagline,
  };
  const site = { '@type': 'WebSite', '@id': abs('/#website'), name: 'Anenoid', url: SITE.url, inLanguage: 'en-IN', publisher: { '@id': abs('/#org') } };
  const title = 'Anenoid HaloWing 1200 · Designer BLDC ceiling fan with light';
  const description = 'HaloWing 1200 by Anenoid: a 1200 mm BLDC ceiling fan with two rings of soft LED light and eight finishes, from Midnight Black to Walnut. Reserve yours.';
  return [{
    path: '/', title, description, llm: 'Product', lastmod: '2026-12-29',
    images: FINISHES.map((f) => `img/products/halowing-1200-${f.id}-hero.webp`),
    markdown: `${description}\n\nThe eight finishes: ${FINISHES.map((f) => f.name).join(', ')}.`,
    html: layout({
      path: '/', title, fullTitle: true, description, bodyClass: 'home', header: 'world', beforeHeader: pre,
      entry: '/src/main.ts', schema: [org, site], ogImage: 'img/og/default.jpg',
      head: '<link rel="preload" href="fonts/anton-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="fonts/oswald-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>',
      body,
    }),
  }];
}
