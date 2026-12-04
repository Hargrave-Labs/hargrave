// Prerenders every public route into dist/<route>/index.html (the home page into
// dist/index.html), so crawlers that don't run JavaScript get each page's text, head
// tags and JSON-LD. Run by `npm run build`, after `vite build`. DECISIONS.md D1.
//
// dist/index.html is the template: it already has the built script and style tags.
// The browser hydrates the result (src/main.tsx).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { publicPaths } from './routes.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = new URL('../dist/', import.meta.url);
const ssrOutDir = fileURLToPath(new URL('../node_modules/.tmp/prerender/', import.meta.url));

// Build src/entry-server.tsx for Node. Not from vite.config.ts: the Cloudflare plugin
// there is for the browser build. Bundling every dependency (noExternal) lets GSAP's
// ES module files load, which Node can't import from node_modules directly.
await build({
  root,
  configFile: false,
  logLevel: 'warn',
  plugins: [react()],
  ssr: { noExternal: true },
  build: { ssr: 'src/entry-server.tsx', outDir: ssrOutDir, emptyOutDir: true },
});

const { render } = await import(pathToFileURL(`${ssrOutDir}entry-server.js`).href);

const template = readFileSync(new URL('index.html', dist), 'utf8');
const ROOT = '<div id="root"></div>';
if (template.split(ROOT).length !== 2) throw new Error(`prerender: dist/index.html needs exactly one ${ROOT}`);

// index.html's fallback head tags (the home page's), replaced by each page's own.
const FALLBACK_TAG = /\n?[ \t]*<(?:title|meta|link) data-fallback\b[^>]*>(?:[^<]*<\/title>)?/g;
const [firstFallback] = template.match(FALLBACK_TAG) ?? [];
if (!firstFallback) throw new Error('prerender: no data-fallback head tags in dist/index.html');
const indent = firstFallback.match(/^\n?([ \t]*)/)[1];

// React writes a page's PageHead tags (<title>, <meta>, <link>) at the start of its
// output; they belong in <head>. JSON-LD <script>s stay in the body, where they render.
const HEAD_TAGS = /^(?:<title>[^<]*<\/title>|<(?:meta|link)\b[^>]*>)+/;

for (const path of publicPaths) {
  const markup = await render(path);
  const head = markup.match(HEAD_TAGS)?.[0] ?? '';
  const body = markup.slice(head.length);

  if (!head.includes('<title>')) throw new Error(`prerender: ${path} rendered no <title>`);
  if (!/<h1[\s>]/.test(body)) throw new Error(`prerender: ${path} rendered no <h1>`);

  // Mark the page's head tags data-fallback too, so main.tsx can drop them when this
  // file is served for another path (it is, for the home page: Cloudflare's SPA
  // fallback). When hydrating, React adopts them as the PageHead tags.
  const headTags = head
    .match(/<title>[^<]*<\/title>|<(?:meta|link)\b[^>]*>/g)
    .map((tag) => `\n${indent}${tag.replace(/^<(\w+)/, '<$1 data-fallback')}`)
    .join('');

  let replacedHead = false;
  const html = template
    .replace(FALLBACK_TAG, () => (replacedHead ? '' : ((replacedHead = true), headTags)))
    .replace(ROOT, () => `<div id="root" data-prerendered="${path}">${body}</div>`);

  const out = path === '/' ? 'index.html' : `${path.slice(1)}/index.html`;
  const file = new URL(out, dist);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, html);
  console.log(`prerendered ${path} -> dist/${out}`);
}
