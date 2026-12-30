import { defineConfig, type Plugin } from 'vite';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// every page the generator wrote (npm run gen); the home page alone if it hasn't run
const list = resolve(__dirname, 'scripts/site/.pages.json');
const pages: string[] = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : ['index.html'];
const input = Object.fromEntries(pages.map((p) => [p.replace(/\/?index\.html$|\.html$/, '') || 'home', resolve(__dirname, p)]));

/** GitHub Pages serves 404.html at any missing path, so its asset links must start at the site root. */
function absolute404(): Plugin {
  return {
    name: 'absolute-404',
    apply: 'build',
    closeBundle() {
      const f = resolve(__dirname, 'dist/404.html');
      if (!existsSync(f)) return;
      const cfg = readFileSync(resolve(__dirname, 'site.config.ts'), 'utf8');
      const url = /url:\s*'([^']+)'/.exec(cfg)?.[1] ?? '/';
      const base = new URL(url).pathname;
      writeFileSync(f, readFileSync(f, 'utf8').replace(/(href|src)="\.\/assets\//g, `$1="${base}assets/`));
    },
  };
}

/**
 * The forms' Supabase key goes into the browser, so only a key made for browsers may pass:
 * a publishable key (sb_publishable_…) or a legacy JWT whose role is "anon".
 * A secret or service_role key stops the build instead of being published.
 * Read from VITE_SUPABASE_ANON_KEY, or SUPABASE_ANON_KEY as it is named on Vercel.
 */
function browserKey(): void {
  const key = (process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
  if (!key) return;
  let ok = key.startsWith('sb_publishable_');
  if (!ok && key.startsWith('eyJ')) {
    try {
      const claims = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'));
      ok = claims.role === 'anon';
    } catch { ok = false; }
  }
  if (!ok) throw new Error('Supabase key refused: only a publishable key or an anon key may go into the website. Never use a secret or service_role key here.');
  process.env.VITE_SUPABASE_ANON_KEY = key;
}
browserKey();

// base './' so the built site works from any folder: a GitHub Pages sub-path or a custom domain
export default defineConfig({
  base: './',
  plugins: [absolute404()],
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input } },
  server: { watch: { ignored: ['**/content/**', '**/templates/**'] } },
});
