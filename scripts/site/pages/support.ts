/** The help centre: hub, FAQ, installation, care, app and remote (content/support/*.md). */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { COMPANY } from '../../../site.config';
import { layout, rel, esc, ICON } from '../html';
import { readDoc, renderMarkdown, relLinks, slugify, ROOT } from '../md';
import type { Built } from '../types';
import { splitDoc, shortBox, tocNav, faqSchema } from './journal';

interface QA { q: string; a: string; html: string }
interface Group { title: string; id: string; items: QA[] }

/** faq.md: "## Group" headings, then "**Question?**" on its own line followed by the answer paragraphs. */
export function readFaq(): { groups: Group[]; intro: string; data: Record<string, any> } {
  const f = join(ROOT, 'content/support/faq.md');
  if (!existsSync(f)) return { groups: [], intro: '', data: {} };
  const { data, content } = matter(readFileSync(f, 'utf8'));
  const parts = content.split(/^## +/m);
  const intro = renderMarkdown(parts[0].replace(/^# .*$/m, '').trim()).html;
  const groups: Group[] = parts.slice(1).map((p) => {
    const [head, ...lines] = p.split('\n');
    const items: QA[] = [];
    let cur: { q: string; a: string[] } | null = null;
    for (const line of lines) {
      const m = line.match(/^\*\*(.+?)\*\*\s*$/);
      if (m) { if (cur) items.push(done(cur)); cur = { q: m[1].trim(), a: [] }; }
      else if (cur) cur.a.push(line);
    }
    if (cur) items.push(done(cur));
    return { title: head.trim(), id: slugify(head), items };
  }).filter((g) => g.items.length);
  return { groups, intro, data };
}
function done(c: { q: string; a: string[] }): QA {
  const raw = c.a.join('\n').trim();
  const html = renderMarkdown(raw).html;
  // plain text for structured data: placeholders filled, comments and tags gone
  const a = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return { q: c.q, a, html };
}

function qaList(items: QA[], group: string, from: (to: string) => string) {
  return `<div class="faq">${items.map((it) => `<details data-group="${group}"><summary>${esc(it.q)}</summary><div class="ans">${relLinks(it.html, from)}</div></details>`).join('')}</div>`;
}

const DOCS: { slug: string; file: string; name: string; blurb: string }[] = [
  { slug: 'installation', file: 'content/support/installation.md', name: 'Installation and safety', blurb: 'What your electrician needs, the ceiling fixing, height and clearances, and the first test.' },
  { slug: 'care', file: 'content/support/care.md', name: 'Care and cleaning', blurb: 'Keeping each finish, the rings of light and the remote looking as they should, year after year.' },
  { slug: 'app-and-remote', file: 'content/support/app-and-remote.md', name: 'The remote and the app', blurb: 'What the included remote does today, and what the AirBlades app and Miro will add.' },
];

function hub(faq: Group[]): Built {
  const path = '/support/';
  const from = (to: string) => rel(path, to);
  const quick = faq.flatMap((g) => g.items.slice(0, 1)).slice(0, 5);
  const cards: [string, string, string][] = [
    ['/support/faq/', 'Frequently asked questions', 'The fan, its light, the remote and app, ordering, installation and warranty, answered plainly.'],
    ...DOCS.map((d) => [`/support/${d.slug}/`, d.name, d.blurb] as [string, string, string]),
    ['/legal/warranty/', 'Warranty', 'What the warranty covers and how to make a claim.'],
    ['/legal/shipping/', 'Shipping and delivery', 'Where we deliver, how long it takes and what to expect on the day.'],
    ['/legal/returns/', 'Returns and refunds', 'How to return a fan, and when and how refunds are made.'],
    ['/contact/', 'Contact us', 'Write to us about an order, an installation or anything else.'],
  ];
  const body = `<section class="page-head wrap" id="top">
    <p class="eyebrow" data-reveal>Support</p>
    <h1 class="page-h" data-reveal>Help <em>centre.</em></h1>
    <p class="page-lede" data-reveal>Everything about owning HaloWing 1200, from the ceiling fixing to the last rotation of the night. If you can't find an answer here, write to us and a person will reply.</p>
  </section>
  <section class="wrap sup-grid" aria-label="Help topics">
    <div class="cards">${cards.map(([p, t, d]) => `<a class="card-l" href="${from(p)}"><h3>${esc(t)}</h3><p>${esc(d)}</p><span class="go">Read ${ICON.arrow}</span></a>`).join('')}</div>
  </section>
  ${quick.length ? `<section class="sec" aria-labelledby="quickTitle"><div class="wrap split top">
    <div><p class="eyebrow">Quick answers</p><h2 class="sec-h" id="quickTitle">The questions we hear <em>most.</em></h2><p class="sec-p">More in the <a class="text-link" href="${from('/support/faq/')}">full FAQ</a>.</p></div>
    ${qaList(quick, 'quick', from)}
  </div></section>` : ''}
  <section class="sec"><div class="wrap sup-contact">
    <div><p class="eyebrow">Still need help?</p><h2 class="sec-h">Write to <em>us.</em></h2></div>
    <div class="sup-contact-r"><p class="sec-p">Email <a class="text-link" href="mailto:${COMPANY.email}">${COMPANY.email}</a>${COMPANY.phone ? ` or call ${esc(COMPANY.phone)}` : ''}${COMPANY.hours ? `, ${esc(COMPANY.hours)}` : ''}. For a complaint, see <a class="text-link" href="${from('/legal/grievance/')}">grievance redressal</a>.</p><a class="btn" href="${from('/contact/')}">Contact us ${ICON.arrow}</a></div>
  </div></section>`;
  const title = 'Help centre: HaloWing 1200 support and answers';
  const description = 'Support for HaloWing 1200: answers about the fan, its light, the remote and app, installation, care, delivery, returns and warranty, with a way to reach us.';
  return { path, title, description, llm: 'Support', html: layout({ path, title, description, body, crumbs: [{ name: 'Support', path }], schema: [{ '@type': 'WebPage', name: 'AirBlades help centre', description }] }) };
}

function faqPage(faq: ReturnType<typeof readFaq>): Built {
  const path = '/support/faq/';
  const from = (to: string) => rel(path, to);
  const all = faq.groups.flatMap((g) => g.items);
  const body = `<section class="page-head wrap" id="top">
    <p class="eyebrow">Support</p>
    <h1 class="page-h">Frequently asked <em>questions.</em></h1>
    <div class="page-lede">${relLinks(faq.intro, from)}</div>
  </section>
  <section class="wrap faq-page">
    <nav class="faq-nav" aria-label="FAQ topics">${faq.groups.map((g) => `<a href="#${g.id}">${esc(g.title)}</a>`).join('')}</nav>
    <div class="faq-groups">${faq.groups.map((g) => `<section class="faq-group" aria-labelledby="${g.id}"><h2 class="faq-gh" id="${g.id}">${esc(g.title)}</h2>${qaList(g.items, g.id, from)}</section>`).join('')}</div>
  </section>`;
  const title = 'HaloWing 1200 FAQ: questions about the fan, answered';
  const description = 'Straight answers about HaloWing 1200: size, motor, the two rings of light, the remote and app, ordering, installation, care, warranty and returns.';
  return {
    path, title, description, llm: 'Support', lastmod: faq.data.updated instanceof Date ? faq.data.updated.toISOString().slice(0, 10) : undefined,
    markdown: faq.groups.map((g) => `## ${g.title}\n\n${g.items.map((i) => `**${i.q}**\n${i.a}`).join('\n\n')}`).join('\n\n'),
    html: layout({ path, title, description, body, crumbs: [{ name: 'Support', path: '/support/' }, { name: 'FAQ', path }], schema: all.length ? [faqSchema(all)] : [] }),
  };
}

function docPage(d: (typeof DOCS)[number]): Built | null {
  const doc = readDoc(d.file);
  if (!doc) return null;
  const path = `/support/${d.slug}/`;
  const from = (to: string) => rel(path, to);
  const h1 = (doc.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? d.name).replace(/<[^>]+>/g, '');
  const { html, short, toc } = splitDoc(doc, false);
  // the first paragraph is the answer-first lede
  const lede = html.match(/^\s*<p>[\s\S]*?<\/p>/)?.[0] ?? '';
  const rest = lede ? html.slice(html.indexOf(lede) + lede.length) : html;
  const updated = doc.data.updated instanceof Date ? doc.data.updated.toISOString().slice(0, 10) : String(doc.data.updated ?? '').slice(0, 10) || undefined;
  const body = `<article class="wrap" id="top">
    <header class="art-head"><p class="eyebrow">Support</p><h1 class="page-h art-h">${esc(h1)}</h1>${lede ? `<div class="page-lede">${relLinks(lede, from)}</div>` : ''}
    ${updated ? `<p class="byline"><span>AirBlades Studio</span><span>Updated <time datetime="${updated}">${new Date(updated + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time></span></p>` : ''}</header>
    <div class="article"><div class="art-body">${shortBox(short)}<div class="prose">${relLinks(rest, from)}</div>
      <p class="sup-more">More help: ${DOCS.filter((x) => x.slug !== d.slug).map((x) => `<a class="text-link" href="${from(`/support/${x.slug}/`)}">${x.name}</a>`).join(' · ')} · <a class="text-link" href="${from('/support/faq/')}">FAQ</a> · <a class="text-link" href="${from('/contact/')}">Contact</a></p>
    </div>${tocNav(toc)}</div>
  </article>`;
  const title = String(doc.data.title ?? d.name);
  const description = String(doc.data.description ?? d.blurb);
  return { path, title, description, llm: 'Support', lastmod: updated, markdown: doc.text,
    html: layout({ path, title, description, body, modified: updated, crumbs: [{ name: 'Support', path: '/support/' }, { name: d.name, path }],
      schema: [{ '@type': 'TechArticle', headline: title, description, dateModified: updated, inLanguage: 'en-IN', author: { '@type': 'Organization', name: 'AirBlades Studio' }, about: { '@type': 'Product', name: 'HaloWing 1200' } }] }) };
}

export function supportPages(): Built[] {
  const faq = readFaq();
  return [hub(faq.groups), ...(faq.groups.length ? [faqPage(faq)] : []), ...(DOCS.map(docPage).filter(Boolean) as Built[])];
}
