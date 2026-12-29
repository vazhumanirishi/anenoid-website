/**
 * /404.html. GitHub Pages serves it at whatever missing path was asked for (/airblades-website/a/b/c),
 * so links relative to the page would break: every root-relative link here is rewritten to an absolute
 * path from the site root (taken from SITE.url, e.g. /airblades-website/).
 */
import { layout } from '../html';
import type { Built } from '../types';
import { SITE } from '../../../site.config';

export function errorPages(): Built[] {
  const path = '/404.html';
  const base = new URL(SITE.url).pathname; // "/airblades-website/"
  const a = (p: string) => base + p.replace(/^\//, '');
  const links: [string, string, string][] = [
    ['/', 'Home', 'The HaloWing 1200, in its eight finishes'],
    ['/halowing-1200/', 'HaloWing 1200', 'The fan, its light and its details'],
    ['/finishes/', 'Finishes', 'Eight finishes, and the rooms they suit'],
    ['/journal/', 'Journal', 'Guides to air, light and choosing a fan'],
    ['/support/', 'Help centre', 'FAQ, installation and care'],
    ['/contact/', 'Contact', 'Write to us'],
  ];
  const body = `
<section class="nf wrap" aria-labelledby="nfH">
  <p class="eyebrow">404 · Page not found</p>
  <h1 class="page-h" id="nfH">This page has <em>drifted away.</em></h1>
  <p class="page-lede">The page you were looking for has moved, or never existed. These will take you somewhere good.</p>
  <ul class="nf-links">${links.map(([p, t, s]) => `<li><a href="${a(p)}"><b>${t}</b><span>${s}</span></a></li>`).join('')}</ul>
  <p class="small">More pages: <a class="text-link" href="${a('/light/')}">Light</a> · <a class="text-link" href="${a('/design/')}">Design</a> · <a class="text-link" href="${a('/the-app/')}">The app</a> · <a class="text-link" href="${a('/compare/')}">Compare</a> · <a class="text-link" href="${a('/about/')}">About</a> · <a class="text-link" href="${a('/legal/')}">Policies</a></p>
</section>`;
  let html = layout({
    path, title: 'Page not found', description: 'The page you were looking for has moved or does not exist. Find HaloWing 1200, the journal and the help centre from here.',
    body, noindex: true, entry: '/src/pages/discover.ts',
  });
  // root-relative links the layout wrote as "./x" become absolute from the site root
  html = html.replace(/(href|src|content|data-root)="\.\/([^"]*)"/g, (_, attr, rest) => `${attr}="${base}${rest}"`);
  return [{ path, title: 'Page not found', description: '', html, index: false }];
}
