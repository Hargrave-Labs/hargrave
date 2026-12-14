import { defineConfig, type Plugin, type Rollup } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { cloudflare } from "@cloudflare/vite-plugin";

const SITE = 'https://hargravelabs.com';

interface RouteHead {
  /** The built file. Cloudflare serves giveaway.html at /giveaway (html_handling: auto-trailing-slash). */
  file: string;
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

const GIVEAWAY_IMAGE = '/og/giveaway.jpg';
const GIVEAWAY_IMAGE_ALT = 'Win a new website for your business. The Hargrave Labs Christmas giveaway.';

/**
 * Pages that need their own title and link preview. The site renders in the browser, and
 * link scrapers (Facebook's among them) don't run JavaScript, so each of these gets a copy
 * of index.html with its own head. The app itself is the same on every page.
 */
const ROUTE_HEADS: RouteHead[] = [
  {
    file: 'giveaway.html',
    path: '/giveaway',
    title: 'Win a new website for your business | Hargrave Labs',
    description:
      'One Australian business wins a new website from Hargrave Labs, with the setup and first 3 months on us. Entries close Wednesday 23 December.',
    image: GIVEAWAY_IMAGE,
    imageAlt: GIVEAWAY_IMAGE_ALT,
  },
  {
    file: 'giveaway/terms.html',
    path: '/giveaway/terms',
    title: 'Giveaway terms | Hargrave Labs',
    description: 'The terms for the Hargrave Labs Christmas giveaway, where one Australian business wins a new website.',
    image: GIVEAWAY_IMAGE,
    imageAlt: GIVEAWAY_IMAGE_ALT,
  },
  // The case studies in the bundled copy (src/data/work.ts): keep the wording in step with it.
  // A project added only in Sanity still opens; its link preview falls back to the home page's.
  {
    file: 'work/mirari-auto-detailing.html',
    path: '/work/mirari-auto-detailing',
    title: 'Mirari Auto Detailing case study | Hargrave Labs',
    description:
      'A night-dark site for a premium mobile detailer, with three clear packages and booking in under a minute.',
    image: '/og/work-mirari-auto-detailing.jpg',
    imageAlt: 'The Mirari Auto Detailing website.',
  },
  {
    file: 'work/mt-entertainment.html',
    path: '/work/mt-entertainment',
    title: 'MT Entertainment case study | Hargrave Labs',
    description:
      'A cinematic portfolio for a photo and film studio: the studio lights come on, then the work takes over.',
    image: '/og/work-mt-entertainment.jpg',
    imageAlt: 'The MT Entertainment website.',
  },
];

/** The home page's head tags in index.html, markers included. */
const ROUTE_HEAD_BLOCK = /<!-- route-head:start[\s\S]*?<!-- route-head:end -->/;

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function headFor(html: string, route: RouteHead) {
  const url = `${SITE}${route.path}`;
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Hargrave Labs" />`,
    `<meta property="og:locale" content="en_AU" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escapeAttr(route.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(route.description)}" />`,
    `<meta property="og:image" content="${SITE}${route.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeAttr(route.imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');

  // index.html carries the home page's canonical and link-preview tags between these markers;
  // each route swaps the whole block for its own, so no page ends up with two og:title tags.
  if (!ROUTE_HEAD_BLOCK.test(html)) {
    throw new Error('route-html: index.html has lost its route-head markers');
  }
  const out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(route.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escapeAttr(route.description)}" />`)
    .replace(ROUTE_HEAD_BLOCK, tags);
  if (
    !out.includes(`<title>${escapeAttr(route.title)}</title>`) ||
    (out.match(/property="og:image"/g) ?? []).length !== 1 ||
    (out.match(/rel="canonical"/g) ?? []).length !== 1
  ) {
    throw new Error(`route-html: couldn't write the head for ${route.path}`);
  }
  return out;
}

/** Emits a copy of the built index.html per route in ROUTE_HEADS, each with its own head. */
function routeHtml(routes: RouteHead[]): Plugin {
  return {
    name: 'hargrave:route-html',
    apply: 'build',
    enforce: 'post',
    applyToEnvironment: (environment) => environment.name === 'client',
    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset') return;
      const html = typeof index.source === 'string' ? index.source : new TextDecoder().decode(index.source);
      for (const route of routes) {
        this.emitFile({ type: 'asset', fileName: route.file, source: headFor(html, route) });
      }
    },
  };
}

interface RouteChunk {
  /** A regular expression the page's path must match; the first match wins. */
  path: string;
  /** The page's module, which App.tsx loads lazily. */
  page: string;
  /** Modules the page imports on demand straight away (a case study's data needs Sanity first). */
  also?: string[];
}

/**
 * The pages' chunks, in App.tsx's route order. Not on the portal's own host, where the portal is
 * the whole site. Anything else on the marketing host is the not-found page, except the portal.
 */
const ROUTE_CHUNKS: RouteChunk[] = [
  { path: '^/$', page: 'src/pages/Home.tsx' },
  { path: '^/privacy/?$', page: 'src/pages/Privacy.tsx' },
  { path: '^/giveaway/?$', page: 'src/pages/Giveaway.tsx' },
  { path: '^/giveaway/terms/?$', page: 'src/pages/GiveawayTerms.tsx' },
  { path: '^/work/[^/]+/?$', page: 'src/pages/CaseStudy.tsx', also: ['src/lib/sanity.ts'] },
  { path: '^/(?!portal(/|$))', page: 'src/pages/NotFound.tsx' },
];
const PORTAL_HOSTS = ['app.hargravelabs.com'];

/**
 * App.tsx loads every page lazily, so a page's code would only be asked for once the app's own
 * script had downloaded and run: a round trip after it. This adds a small inline script to the
 * built index.html (and so to its route copies) that reads the address and starts the page's
 * chunk, and the chunks it imports, alongside the app's script with <link rel="modulepreload">.
 * index.html also answers every address Cloudflare has no file for (single-page mode), so the
 * script carries the whole table.
 */
function routePreload(routes: RouteChunk[]): Plugin {
  return {
    name: 'hargrave:route-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle || !ctx.chunk) return html;
        const chunks = Object.values(bundle).filter((c): c is Rollup.OutputChunk => c.type === 'chunk');
        const byModule = (id: string) => chunks.find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith(`/${id}`));
        // A chunk and every chunk it imports statically, by file name.
        const closure = (chunk: Rollup.OutputChunk, into = new Set<string>()) => {
          if (into.has(chunk.fileName)) return into;
          into.add(chunk.fileName);
          for (const file of chunk.imports) {
            const dep = bundle[file];
            if (dep?.type === 'chunk') closure(dep, into);
          }
          return into;
        };
        // What the page already loads with the app's script.
        const loaded = closure(ctx.chunk);
        const table = routes.map((route) => {
          const files = new Set<string>();
          for (const id of [route.page, ...(route.also ?? [])]) {
            const chunk = byModule(id);
            if (!chunk) throw new Error(`route-preload: no chunk for ${id}`);
            closure(chunk, files);
          }
          return [route.path, [...files].filter((f) => !loaded.has(f)).map((f) => `/${f}`)];
        });
        const script =
          `(function(h,p,t){if(${JSON.stringify(PORTAL_HOSTS)}.indexOf(h)>=0)return;` +
          `for(var i=0;i<t.length;i++)if(new RegExp(t[i][0]).test(p)){` +
          `t[i][1].forEach(function(f){var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href=f;document.head.appendChild(l)});return}` +
          `})(location.hostname,location.pathname,${JSON.stringify(table)})`;
        return {
          html,
          tags: [{ tag: 'script', children: script, injectTo: 'head' }],
        };
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare(), routePreload(ROUTE_CHUNKS), routeHtml(ROUTE_HEADS)],
})
