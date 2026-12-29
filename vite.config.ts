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

// base './' so the built site works from any folder: a GitHub Pages sub-path or a custom domain
export default defineConfig({
  base: './',
  plugins: [absolute404()],
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input } },
  server: { watch: { ignored: ['**/content/**', '**/templates/**'] } },
});
