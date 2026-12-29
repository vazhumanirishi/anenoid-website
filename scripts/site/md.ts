/** Markdown content (journal, support, legal): front matter, HTML with heading ids, a contents list. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';
import { COMPANY, COMMERCE, SPECS_TBC, POLICY } from '../../site.config';

export const ROOT = join(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
export const slugify = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);

export interface Doc { data: Record<string, any>; html: string; text: string; toc: { id: string; title: string }[]; file: string }

/**
 * Placeholders a writer can use in content, filled from site.config (or a visible "to be announced"):
 * {{email}} {{phone}} {{legalName}} {{address}} {{gstin}} {{grievanceName}} {{grievanceEmail}} {{warrantyYears}} ...
 */
const TBA = '<span class="tbc">to be announced</span>';
function fill(src: string): string {
  const v: Record<string, string | number | null | undefined> = {
    email: COMPANY.email, phone: COMPANY.phone, legalName: COMPANY.legalName, address: COMPANY.address, gstin: COMPANY.gstin, cin: COMPANY.cin,
    hours: COMPANY.hours, countryOfOrigin: COMPANY.countryOfOrigin,
    grievanceName: COMPANY.grievance.name, grievanceEmail: COMPANY.grievance.email, grievancePhone: COMPANY.grievance.phone,
    warrantyYears: SPECS_TBC.warrantyYears, motorWarrantyYears: SPECS_TBC.motorWarrantyYears,
    price: COMMERCE.price, mrp: COMMERCE.mrp,
    ...POLICY,
  };
  return src.replace(/\{\{(\w+)\}\}/g, (_, k) => (v[k] != null && v[k] !== '' ? String(v[k]) : TBA));
}

export function renderMarkdown(src: string, file = ''): Doc {
  const { data, content } = matter(src);
  const toc: Doc['toc'] = [];
  const used = new Set<string>();
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        let id = slugify(inner);
        while (used.has(id)) id += '-2';
        used.add(id);
        if (depth === 2) toc.push({ id, title: inner.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&') });
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const ext = /^https?:/.test(href);
        return `<a href="${href}"${title ? ` title="${title}"` : ''}${ext ? ' rel="noopener" target="_blank"' : ''}>${text}</a>`;
      },
    },
  });
  const filled = fill(content);
  const html = md.parse(filled) as string;
  const text = filled.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').trim();
  return { data, html, text, toc, file };
}

export function readDoc(rel: string): Doc | null {
  const f = join(ROOT, rel);
  return existsSync(f) ? renderMarkdown(readFileSync(f, 'utf8'), rel) : null;
}
export function readDir(rel: string): Doc[] {
  const d = join(ROOT, rel);
  if (!existsSync(d)) return [];
  return readdirSync(d).filter((f) => f.endsWith('.md')).sort().map((f) => renderMarkdown(readFileSync(join(d, f), 'utf8'), `${rel}/${f}`));
}

/** Internal links in content are written site-absolute (/support/); make them relative to the page. */
export function relLinks(html: string, rel: (to: string) => string): string {
  return html.replace(/href="(\/[^"]*)"/g, (_, p) => `href="${rel(p)}"`);
}
