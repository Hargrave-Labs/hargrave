// Writes dist/sitemap.xml from the routes in src/App.tsx, so a new <Route path="...">
// is listed on the next build. Run by `npm run build`, after `vite build`.
import { writeFileSync } from 'node:fs';
import { publicPaths, siteUrl } from './routes.mjs';

const urls = publicPaths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`);

writeFileSync(
  new URL('../dist/sitemap.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
);
console.log(`dist/sitemap.xml: ${urls.length} URLs`);
