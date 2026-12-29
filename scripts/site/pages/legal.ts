/** The policy pages: privacy, terms, shipping, returns, warranty, cookies, grievance, and an index. */
import { layout, rel, abs, esc, ICON } from '../html';
import { readDoc, renderMarkdown, relLinks, type Doc } from '../md';
import type { Built } from '../types';

const POLICIES: [slug: string, nav: string][] = [
  ['privacy', 'Privacy notice'],
  ['terms', 'Terms of sale and use'],
  ['shipping', 'Shipping and delivery'],
  ['returns', 'Returns, refunds and cancellation'],
  ['warranty', 'Warranty'],
  ['cookies', 'Cookie notice'],
  ['grievance', 'Grievance redressal'],
];

/** A front-matter string with {{placeholders}} filled, as inline HTML. */
const inline = (s: unknown) => renderMarkdown(String(s)).html.trim().replace(/^<p>|<\/p>$/g, '');
const human = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const iso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));

const REVIEW_NOTE = '<p class="pending">This policy will be reviewed by our legal advisers before sales open.</p>';

function questions(path: string): string {
  const r = (p: string) => rel(path, p);
  return `<section class="sec legal-q">
  <div class="wrap split">
    <div><p class="eyebrow">Questions?</p><h2 class="sec-h">We're happy to <em>explain.</em></h2></div>
    <div><p class="sec-p">If anything here is unclear, write to us and a person will reply. If something has gone wrong, our grievance officer will put it right.</p>
      <p style="display:flex;gap:12px;flex-wrap:wrap;margin-top:26px"><a class="btn" href="${r('/contact/')}">Contact us</a><a class="btn ghost" href="${r('/legal/grievance/')}">Grievance redressal</a></p></div>
  </div>
</section>`;
}

function policyPage(slug: string, doc: Doc): Built {
  const path = `/legal/${slug}/`;
  const r = (p: string) => rel(path, p);
  const d = doc.data;
  const updated = iso(d.updated);
  const summary: string[] = Array.isArray(d.summary) ? d.summary : [];
  const others = POLICIES.filter(([s]) => s !== slug);
  const body = `
<header class="page-head doc wrap">
  <p class="eyebrow">Policies</p>
  <h1 class="page-h">${esc(d.title)}</h1>
  <p class="page-lede">${esc(d.description)}</p>
  <p class="byline"><span>Last updated <time datetime="${updated}">${human(updated)}</time></span><span>${esc(d.title)} · AirBlades</span></p>
</header>
<div class="wrap article">
  <article>
    ${summary.length ? `<aside class="short" aria-label="In short"><p class="short-k">In short</p><ul>${summary.map((s) => `<li>${relLinks(inline(s), r)}</li>`).join('')}</ul></aside>` : ''}
    ${REVIEW_NOTE}
    <div class="prose">${relLinks(doc.html, r)}</div>
    <nav class="legal-more prose" style="margin-top:3em;padding-top:2em;border-top:1px solid var(--line)" aria-label="Other policies"><p class="eyebrow">Other policies</p><ul>${others.map(([s, t]) => `<li><a href="${r(`/legal/${s}/`)}">${t}</a></li>`).join('')}</ul></nav>
  </article>
  ${doc.toc.length ? `<nav class="toc" aria-label="On this page"><p>On this page</p>${doc.toc.map((t) => `<a href="#${t.id}">${esc(t.title)}</a>`).join('')}</nav>` : ''}
</div>
${questions(path)}`;
  const html = layout({
    path, title: d.title, description: d.description, body,
    crumbs: [{ name: 'Policies', path: '/legal/' }, { name: d.title, path }],
    schema: [{ '@type': 'WebPage', '@id': abs(path), url: abs(path), name: d.title, description: d.description, dateModified: updated, inLanguage: 'en-IN', isPartOf: { '@id': abs('/#website') } }],
    modified: updated,
  });
  return { path, title: d.title, description: d.description, html, lastmod: updated, llm: 'Policies', markdown: doc.text };
}

export function legalPages(): Built[] {
  const docs = POLICIES.map(([s]) => [s, readDoc(`content/legal/${s}.md`)] as const).filter((x): x is readonly [string, Doc] => !!x[1]);
  const pages = docs.map(([s, d]) => policyPage(s, d));

  const path = '/legal/';
  const r = (p: string) => rel(path, p);
  const latest = docs.map(([, d]) => iso(d.data.updated)).sort().pop() ?? new Date().toISOString().slice(0, 10);
  const description = 'Every AirBlades policy in one place: privacy, terms of sale, shipping, returns and refunds, warranty, cookies and grievance redressal.';
  const body = `
<header class="page-head wrap">
  <p class="eyebrow">Policies</p>
  <h1 class="page-h">The fine print, <em>plainly.</em></h1>
  <p class="page-lede">How we sell, deliver, guarantee and look after your data, written to be read. Each policy starts with a short summary.</p>
</header>
<section class="wrap" style="padding-bottom:120px">
  <div class="cards">
    ${docs.map(([s, d]) => `<a class="card-l" href="${r(`/legal/${s}/`)}"><h2 style="font:300 26px/1.15 var(--serif)">${esc(d.data.title)}</h2><p>${esc(d.data.description)}</p><span class="go">Read ${ICON.arrow}</span></a>`).join('\n    ')}
  </div>
</section>
${questions(path)}`;
  pages.unshift({
    path, title: 'Policies', description, lastmod: latest, llm: 'Policies',
    html: layout({ path, title: 'Policies', description, body, crumbs: [{ name: 'Policies', path }],
      schema: [{ '@type': 'CollectionPage', '@id': abs(path), url: abs(path), name: 'AirBlades policies', description, dateModified: latest, hasPart: docs.map(([s, d]) => ({ '@type': 'WebPage', name: d.data.title, url: abs(`/legal/${s}/`) })) }] }),
  });
  return pages;
}
