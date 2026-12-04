// Writes dist/sitemap.xml from the routes in src/App.tsx, so a new <Route path="...">
// is listed on the next build. Run by `npm run build`, after `vite build`.
import { readFileSync, writeFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

const siteUrl = read('src/config/site.ts').match(/export const SITE_URL = '([^']+)'/)?.[1];
if (!siteUrl) throw new Error('generate-sitemap: SITE_URL not found in src/config/site.ts');

// Every <Route path="...">, except wildcard and :param routes and the portal (noindex).
const paths = [...read('src/App.tsx').matchAll(/<Route\b[^>]*?\bpath="([^"]+)"/g)]
  .map(([, path]) => path)
  .filter((path) => !/[*:]/.test(path) && !path.startsWith('/portal'));

if (!paths.length) throw new Error('generate-sitemap: no routes found in src/App.tsx');
const relative = paths.find((path) => !path.startsWith('/'));
if (relative) throw new Error(`generate-sitemap: route "${relative}" is not absolute; give it a full path`);

const urls = [...new Set(paths)].map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`);

writeFileSync(
  new URL('../dist/sitemap.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
);
console.log(`dist/sitemap.xml: ${urls.length} URLs`);
