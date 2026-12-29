/** The journal: an index of articles and one page per article (content/journal/*.md), plus the RSS feed. */
import { Marked } from 'marked';
import { SITE } from '../../../site.config';
import { FINISHES } from '../../../src/data';
import { layout, rel, abs, esc, ICON } from '../html';
import { readDir, relLinks, type Doc } from '../md';
import type { Built } from '../types';

export interface Article {
  slug: string; title: string; description: string; date: string; updated: string; category: string; readingTime: string;
  faq: { q: string; a: string }[]; related: string[]; doc: Doc; body: string; short: string; toc: Doc['toc'];
}

const iso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? '').slice(0, 10));
const human = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const catSlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const inline = new Marked();
export const mdInline = (s: string) => inline.parseInline(s) as string;

/**
 * Split a rendered article into its parts: drop the H1 (the page header carries it), lift the "In short"
 * blockquote into its own box, and strip the "Frequently asked questions" section (rendered from front matter).
 */
export function splitDoc(doc: Doc, faqFromMatter: boolean) {
  let html = doc.html.replace(/<h1[^>]*>[\s\S]*?<\/h1>\s*/, '');
  let short = '';
  html = html.replace(/<blockquote>\s*<p><strong>In short<\/strong><\/p>([\s\S]*?)<\/blockquote>\s*/, (_, inner) => { short = inner; return ''; });
  let toc = doc.toc;
  if (faqFromMatter) {
    html = html.replace(/<h2 id="(frequently-asked-questions|faq|questions)[^"]*">[\s\S]*?(?=<h2 |$)/, '');
    toc = toc.filter((t) => !/^(frequently asked questions|faq|questions)$/i.test(t.title.trim()));
  }
  return { html, short, toc };
}

export function shortBox(inner: string) {
  return inner ? `<aside class="short" aria-label="In short"><p class="short-k">In short</p>${inner}</aside>` : '';
}
export function faqBlock(faq: { q: string; a: string }[], group: string, from: (to: string) => string, heading = 'Frequently asked questions') {
  if (!faq.length) return '';
  return `<section class="art-faq" aria-labelledby="faq-${group}"><h2 class="sec-h small-h" id="faq-${group}">${heading}</h2><div class="faq">${faq
    .map((f) => `<details data-group="${group}"><summary>${esc(f.q)}</summary><div class="ans"><p>${relLinks(mdInline(f.a), from)}</p></div></details>`).join('')}</div></section>`;
}
export const faqSchema = (faq: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') } })),
});
export function tocNav(toc: Doc['toc'], label = 'On this page') {
  return toc.length > 2 ? `<nav class="toc" aria-label="${label}"><p>${label}</p>${toc.map((t) => `<a href="#${t.id}">${esc(t.title)}</a>`).join('')}</nav>` : '<div></div>';
}

let cache: Article[] | null = null;
export function journalList(): Article[] {
  if (cache) return cache;
  cache = readDir('content/journal').map((doc) => {
    const d = doc.data;
    const faq = Array.isArray(d.faq) ? d.faq.filter((f: any) => f?.q && f?.a) : [];
    const { html, short, toc } = splitDoc(doc, faq.length > 0);
    return {
      slug: String(d.slug || doc.file.split('/').pop()!.replace(/\.md$/, '')), title: String(d.title), description: String(d.description ?? ''),
      date: iso(d.date), updated: iso(d.updated ?? d.date), category: String(d.category ?? 'Journal'), readingTime: String(d.readingTime ?? ''),
      faq, related: Array.isArray(d.related) ? d.related.map(String) : [], doc, body: html, short, toc,
    };
  }).sort((a, b) => (b.date === a.date ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date)));
  return cache;
}

/** Each article's cover: a product render that fits its subject. */
const COVER: Record<string, [string, string]> = {
  'bldc-vs-induction-ceiling-fans': ['graphite', 'motor'], 'ceiling-fan-for-pets': ['olive', 'under'], 'ceiling-fan-with-light-guide': ['midnight', 'under'],
  'designer-ceiling-fans-living-room': ['walnut', 'hero'], 'fan-height-and-downrod': ['champagne', 'canopy'], 'ceiling-fan-energy-use-india': ['chalk', 'motor'],
  'choosing-a-fan-finish': ['espresso', 'hero'], 'caring-for-your-ceiling-fan': ['chalk', 'canopy'], 'sleep-better-with-a-ceiling-fan': ['ink', 'under'],
  'smart-ceiling-fans-app-voice': ['ink', 'hero'], 'ceiling-fan-summer-winter-mode': ['espresso', 'under'], 'ceiling-fan-size-by-room': ['olive', 'hero'],
};
export function cover(slug: string, from: string, kind: 'sm' | 'cut' | '' = 'sm') {
  const [f, v] = COVER[slug] ?? ['midnight', 'hero'];
  return rel(from, `/img/products/halowing-1200-${f}-${v}${kind ? '-' + kind : ''}.webp`);
}
/** The card's colour world: the finish its cover shows. */
export function world(slug: string) {
  const f = FINISHES.find((x) => x.id === (COVER[slug] ?? ['midnight'])[0])!;
  return `--cw:${f.w};--cx:${f.x};--ct:${f.t}`;
}

function card(a: Article, from: string, lead = false) {
  return `<a class="card-l art-card${lead ? ' lead' : ''}" href="${rel(from, `/journal/${a.slug}/`)}" data-cat="${catSlug(a.category)}" style="${world(a.slug)}">
    <span class="card-media"><img src="${cover(a.slug, from, 'cut')}" alt="" loading="${lead ? 'eager' : 'lazy'}" width="800" height="600"></span>
    <span class="eyebrow">${esc(a.category)}</span>
    <h3>${esc(a.title)}</h3>
    <p>${esc(a.description)}</p>
    <span class="card-meta"><time datetime="${a.date}">${human(a.date)}</time>${a.readingTime ? `<span>${esc(a.readingTime)} read</span>` : ''}</span>
  </a>`;
}

const PUBLISHER = { '@type': 'Organization', name: SITE.name, url: SITE.url, logo: { '@type': 'ImageObject', url: abs('favicon.svg') } };

function indexPage(list: Article[]): Built {
  const path = '/journal/';
  const cats = [...new Set(list.map((a) => a.category))];
  const [lead, ...rest] = list;
  const body = `<section class="page-head wrap" id="top">
    <p class="eyebrow" data-reveal>Journal</p>
    <h1 class="page-h" data-reveal>Notes on air, light <em>and living well.</em></h1>
    <p class="page-lede" data-reveal>Plain guides to choosing, hanging and living with a ceiling fan, written by the people who make HaloWing 1200. Answers first, no jargon.</p>
  </section>
  <section class="wrap jr-lead" aria-label="Latest article">${lead ? card(lead, path, true) : ''}</section>
  <section class="wrap jr-list" aria-labelledby="allTitle">
    <div class="jr-bar">
      <h2 class="sr-only" id="allTitle">All articles</h2>
      <div class="chips" role="group" aria-label="Filter by topic">
        <a class="chip" href="#all" data-filter="all" aria-pressed="true">All</a>
        ${cats.map((c) => `<a class="chip" href="#${catSlug(c)}" data-filter="${catSlug(c)}" aria-pressed="false">${esc(c)}</a>`).join('')}
      </div>
    </div>
    <div class="cards jr-grid" id="all">${rest.map((a) => card(a, path)).join('')}</div>
    ${cats.map((c) => `<div class="jr-cat" id="${catSlug(c)}"><h3 class="jr-cat-h">${esc(c)}</h3><ul>${list.filter((a) => a.category === c).map((a) => `<li><a href="${rel(path, `/journal/${a.slug}/`)}">${esc(a.title)}</a></li>`).join('')}</ul></div>`).join('')}
  </section>
  <script type="module">
    // topic chips: filter the grid in place; without script the chips jump to each topic's list below
    const chips = [...document.querySelectorAll('[data-filter]')];
    const cards = [...document.querySelectorAll('.art-card')];
    document.documentElement.classList.add('jr-js');
    chips.forEach((c) => c.addEventListener('click', (e) => {
      e.preventDefault();
      const f = c.dataset.filter;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      cards.forEach((k) => { k.hidden = f !== 'all' && k.dataset.cat !== f; });
    }));
  </script>`;
  const title = 'Journal: ceiling fan guides for Indian homes';
  const description = 'Plain, answer-first guides to choosing, sizing, hanging, lighting and caring for a ceiling fan in an Indian home, from the makers of HaloWing 1200.';
  return {
    path, title, description, llm: 'Journal', lastmod: list[0]?.updated,
    html: layout({
      path, title, description, body, crumbs: [{ name: 'Journal', path }],
      schema: [{ '@type': 'Blog', name: 'Anenoid Journal', url: abs(path), inLanguage: 'en-IN', publisher: PUBLISHER,
        blogPost: list.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: abs(`/journal/${a.slug}/`), datePublished: a.date })) }],
    }),
  };
}

function articlePage(a: Article, list: Article[]): Built {
  const path = `/journal/${a.slug}/`;
  const from = (to: string) => rel(path, to);
  const related = a.related.map((s) => list.find((x) => x.slug === s)).filter(Boolean) as Article[];
  const more = related.length ? related : list.filter((x) => x.slug !== a.slug && x.category === a.category).slice(0, 3);
  const body = `<article class="wrap" id="top">
    <header class="art-head">
      <p class="eyebrow">${esc(a.category)}</p>
      <h1 class="page-h art-h">${esc(a.title)}</h1>
      <p class="page-lede">${esc(a.description)}</p>
      <p class="byline"><span>By Anenoid Studio</span><span>Published <time datetime="${a.date}">${human(a.date)}</time></span>${a.updated !== a.date ? `<span>Updated <time datetime="${a.updated}">${human(a.updated)}</time></span>` : ''}${a.readingTime ? `<span>${esc(a.readingTime)} read</span>` : ''}</p>
    </header>
    <div class="article">
      <div class="art-body">
        ${shortBox(a.short)}
        <div class="prose">${relLinks(a.body, from)}</div>
        ${faqBlock(a.faq, 'art', from)}
      </div>
      ${tocNav(a.toc)}
    </div>
  </article>
  ${more.length ? `<section class="sec" aria-labelledby="moreTitle"><div class="wrap"><p class="eyebrow">Keep reading</p><h2 class="sec-h" id="moreTitle">More from the <em>journal</em></h2><div class="cards jr-more">${more.map((m) => card(m, path)).join('')}</div></div></section>` : ''}
  <section class="sec art-cta"><div class="wrap"><div class="cta-card">
    <div><p class="eyebrow">HaloWing 1200</p><h2 class="sec-h">A ceiling fan with <em>two rings of light.</em></h2><p class="sec-p">1200 mm sweep, a brushless DC motor hidden in the body, and one finish from canopy to blade tip, in eight finishes.</p></div>
    <a class="btn" href="${from('/halowing-1200/')}">Discover HaloWing 1200 ${ICON.arrow}</a>
  </div></div></section>`;
  const schema: object[] = [{
    '@type': 'BlogPosting', headline: a.title, description: a.description, datePublished: a.date, dateModified: a.updated,
    author: { '@type': 'Organization', name: 'Anenoid Studio', url: abs('/about/') }, publisher: PUBLISHER,
    mainEntityOfPage: { '@type': 'WebPage', '@id': abs(path) }, image: abs(SITE.ogImage), inLanguage: 'en-IN', articleSection: a.category,
    about: { '@type': 'Product', name: 'HaloWing 1200', brand: { '@type': 'Brand', name: SITE.name } },
  }];
  if (a.faq.length) schema.push(faqSchema(a.faq));
  const title = a.title.length > 62 ? a.title : a.title;
  return {
    path, title, description: a.description, llm: 'Journal', lastmod: a.updated, markdown: a.doc.text,
    html: layout({ path, title, description: a.description, body, ogType: 'article', published: a.date, modified: a.updated, schema,
      crumbs: [{ name: 'Journal', path: '/journal/' }, { name: a.title, path }] }),
  };
}

export function journalPages(): Built[] {
  const list = journalList();
  return [indexPage(list), ...list.map((a) => articlePage(a, list))];
}

const x = (s: string) => esc(s).replace(/'/g, '&apos;');
export function journalFeed(): string {
  const list = journalList();
  const rfc = (d: string) => new Date(d + 'T06:00:00Z').toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Anenoid Journal</title>
  <link>${abs('/journal/')}</link>
  <atom:link href="${abs('journal-feed.xml')}" rel="self" type="application/rss+xml"/>
  <description>Guides to choosing, hanging and living with a ceiling fan, from the makers of HaloWing 1200.</description>
  <language>en-in</language>
  ${list[0] ? `<lastBuildDate>${rfc(list[0].updated)}</lastBuildDate>` : ''}
${list.map((a) => `  <item>
    <title>${x(a.title)}</title>
    <link>${abs(`/journal/${a.slug}/`)}</link>
    <guid isPermaLink="true">${abs(`/journal/${a.slug}/`)}</guid>
    <pubDate>${rfc(a.date)}</pubDate>
    <category>${x(a.category)}</category>
    <description>${x(a.description)}</description>
  </item>`).join('\n')}
</channel>
</rss>
`;
}
