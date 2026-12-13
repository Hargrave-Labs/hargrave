import { defineConfig, type Plugin } from 'vite'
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
    title: 'Win a free website | Hargrave Labs',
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

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare(), routeHtml(ROUTE_HEADS)],
})
