// Every internal link and asset on every generated page must lead somewhere. node scripts/check-links.mjs [dist]
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
const root = resolve(process.argv[2] || '.');
const pages = JSON.parse(readFileSync('scripts/site/.pages.json', 'utf8'));
const bad = new Map();
for (const p of pages) {
  const html = readFileSync(join(root, p), 'utf8');
  const dir = dirname(join(root, p));
  for (const m of html.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:|\/src\/|\/@)/.test(u) || u.startsWith('{')) continue;
    if (p === '404.html' && u.startsWith('/')) continue; // absolute to the live site path
    let f = resolve(dir, u);
    if (!existsSync(f)) { const pub = resolve(root, 'public', f.slice(root.length + 1)); if (existsSync(pub)) f = pub; }
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { if (!bad.has(u)) bad.set(u, new Set()); bad.get(u).add(p); }
  }
}
for (const [u, ps] of bad) console.log(`${u}  <-  ${[...ps].slice(0, 3).join(', ')}${ps.size > 3 ? ` (+${ps.size - 3})` : ''}`);
console.log(bad.size ? `${bad.size} broken targets` : 'all links resolve');
