// The site URL and the public routes, read from the source so the sitemap and the
// prerender stay in step with src/config/site.ts and the <Route>s in src/App.tsx.
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

export const siteUrl = read('src/config/site.ts').match(/export const SITE_URL = '([^']+)'/)?.[1];
if (!siteUrl) throw new Error('routes: SITE_URL not found in src/config/site.ts');

// Every <Route path="...">, except wildcard and :param routes and the portal (noindex).
const paths = [...read('src/App.tsx').matchAll(/<Route\b[^>]*?\bpath="([^"]+)"/g)]
  .map(([, path]) => path)
  .filter((path) => !/[*:]/.test(path) && !path.startsWith('/portal'));

if (!paths.length) throw new Error('routes: no routes found in src/App.tsx');
const relative = paths.find((path) => !path.startsWith('/'));
if (relative) throw new Error(`routes: route "${relative}" is not absolute; give it a full path`);

export const publicPaths = [...new Set(paths)];
