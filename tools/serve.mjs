/* Local preview that behaves like Vercel: clean URLs, the 404 page, redirects from vercel.json, and /api/submit.
   Reads settings for the form from .env (not committed). Run: npm run dev, then open http://localhost:5300 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT = path.join(ROOT, 'dist'), PORT = Number(process.env.PORT) || 5300;
if (fs.existsSync(path.join(ROOT, '.env'))) for (const l of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const { default: submit } = await import('../api/submit.js');
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = decodeURIComponent(url.pathname);
  if (p === '/api/submit' || p === '/api/submit/') return submit(req, res);
  const rd = vercel.redirects.find((r) => (r.source.endsWith('(.*)') ? p.startsWith(r.source.replace('(.*)', '')) : r.source === p));
  if (rd) { res.writeHead(rd.permanent ? 308 : 307, { Location: rd.destination }); return res.end(); }
  if (!p.endsWith('/') && !path.extname(p)) { res.writeHead(308, { Location: p + '/' + url.search }); return res.end(); }
  let f = path.join(OUT, p.endsWith('/') ? p + 'index.html' : p);
  if (!f.startsWith(OUT) || !fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(fs.readFileSync(path.join(OUT, '404.html'))); }
  const csp = vercel.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value.replace('; upgrade-insecure-requests', '');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Content-Security-Policy': csp, 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`preview on http://localhost:${PORT}`));
