# DECISIONS — Hargrave Labs website

Architecture/approach decision record. Format: context → decision → rationale → alternatives → consequences → status.

## D1 — Prerender every public page at build time (Vite SSR build + `react-dom/static`)

- **Context:**
  - The site was a client-rendered single-page app: React Router in library mode (`BrowserRouter`), mounted with `createRoot`. `dist/` held one HTML file with an empty `<div id="root">`.
  - Crawlers that don't run JavaScript therefore saw only `index.html`'s title, description and Organization JSON-LD on every URL. These include GPTBot, ClaudeBot, PerplexityBot and Google's first pass (site audit, 4 December 2026).
  - It deploys as a Cloudflare Worker with static assets, which Workers Builds builds from GitHub. The build therefore has to run in plain Node, with no headless-browser download.
  - The pages lean on GSAP (ScrollTrigger), Framer Motion and a WebGL intro, and none of the animations may change.
- **Decision:** `npm run build` now runs `scripts/prerender.mjs` after `vite build`.
  - **The prerender:**
    - The script builds `src/entry-server.tsx` with Vite's SSR build, then renders each public route with React 19's `prerender` from `react-dom/static`.
    - Each route's HTML goes to `dist/<route>/index.html`, and the home page to `dist/index.html`. The routes are the `<Route path>`s in `src/App.tsx`, the same list the sitemap uses (`scripts/routes.mjs`).
    - The page's title, description, canonical and Open Graph tags go in `<head>`. The full page markup, including its JSON-LD, goes in `#root`.
  - **In the browser:**
    - `src/main.tsx` hydrates (`hydrateRoot`) when `#root`'s `data-prerendered` path matches the current path.
    - Anywhere else it clears that markup and the page's head tags, then renders with `createRoot` as before. That covers the portal, the app subdomain and unknown URLs, all of which get the home page's HTML through Cloudflare's single-page-app fallback.
  - **Animations:**
    - `index.html` hides a prerendered `#root` (`visibility: hidden`). `ShowWhenHydrated` shows it once hydration has finished and the browser-only values are in place, just before the first paint.
    - The visitor therefore sees what they saw before: a blank page, then the intro and animations from their start states.
    - Crawlers read the markup whatever the CSS says, and `<noscript>` shows the page to visitors without JavaScript.
  - **Browser-only code:**
    - `useHydrated()` (`useSyncExternalStore`) is false in the prerender and during hydration. Four things render only once it is true, so hydration sees exactly the prerendered markup: the intro overlay, the hero's WebGL aurora, the hero clock and the footer year (`CurrentYear`).
    - `isPortalHost` and `portalEntryHref()` handle a missing `window`.
    - Everything else that touches `window`, `document`, `matchMedia`, GSAP or `<canvas>` already ran in effects, and React doesn't run effects when prerendering.
    - `gsap.registerPlugin(ScrollTrigger)` stays at module scope, because ScrollTrigger skips its setup when there is no `window`.
    - Lenis isn't used.
  - **Hosting:**
    - `wrangler.jsonc` sets `assets.html_handling` to `"drop-trailing-slash"`. With it, `/privacy` serves `privacy/index.html` with status 200, and `/privacy/` redirects to `/privacy`.
    - Cloudflare's default, `auto-trailing-slash`, would redirect `/privacy` to `/privacy/`, away from the canonical URL. Confirmed in Cloudflare's asset-worker code in `node_modules/miniflare`.
- **Rationale:**
  - This is option (b) in the brief's order of preference. Option (a), React Router's own prerendering, needs framework mode, and the app uses library mode with no `@react-router/dev`.
  - (b) adds no dependency, because Vite and `react-dom` are already installed. It downloads no browser, and it runs inside `npm run build`, so Workers Builds needs no change.
- **Alternatives:**
  - **React Router framework mode with `prerender`:** rejected. It means migrating the routing, the entry points and the Cloudflare plugin setup, for no other gain.
  - **A prerender plugin** (react-snap, puppeteer- or Playwright-based plugins): rejected. Most drive a headless Chrome that has to be downloaded in CI, and all add a dependency.
  - **`renderToString`:** rejected. It doesn't wait for Suspense, so the lazily loaded service-card wireframes would be left to the browser, with a hydration error.
  - **Always `createRoot` over the prerendered markup:** simpler, but it throws the server DOM away. It remains the path for pages that weren't prerendered.
  - **Showing the prerendered page before JavaScript loads:** rejected. The content would appear, then GSAP would hide it and animate it back in, which changes how the intro and the hero look.
  - **Fetching the Sanity portfolio at build time:** deferred (see consequences).
- **Consequences:**
  - **Pages:**
    - Five pages ship full HTML: `/`, `/privacy`, `/contact`, `/services/websites` and `/services/ai-automation`.
    - A new `<Route path="...">` in `src/App.tsx` is prerendered automatically.
    - The build fails if a route renders no `<title>` or `<h1>`, or if rendering throws.
  - **First paint:** it doesn't get faster. The page stays blank until JavaScript runs, as before, so the gain is for crawlers and link previews. If the animations are ever reworked to start from CSS, the hiding can go and pages can paint straight from the HTML.
  - **Rule for new code:** code that reads browser state during render must go through `useHydrated()` or move into an effect. Otherwise hydration mismatches, and production React re-renders the page from scratch and logs a hydration error. Nothing breaks visibly, but it costs time and log noise.
  - **Missing from the HTML:**
    - The prerendered HTML has no clock times, no footer year, no intro overlay and no aurora canvas. The browser adds them before the first paint.
    - Portfolio projects still load from Sanity in the browser, so the projects themselves are not in the HTML. That covers the home page's "Selected Work" and the websites page's "Recent work".
  - **Animation timing:** a GSAP tween that starts on mount without a scroll trigger can be up to one frame along when the page is shown. The only one is the service pages' hero fade-in.
  - **Other paths:**
    - Cloudflare serves the prerendered home page for every path that isn't a file. A crawler fetching a portal URL or a mistyped URL now gets the home page's content with a canonical link to `/`, where before it got an empty shell.
    - Unknown URLs still return 200 (a soft 404), as before.
  - **`/contact` heading:** the page now has an H1. The contact section renders its "Get in touch" heading as an `h1` there and an `h2` on the home page. Both share the same base styles, so it looks the same.
  - **Local preview:** on a localhost preview of a production build (`npm run preview`), the "Client Login" links keep the production portal URL after hydration. `npm run dev` doesn't prerender and is unaffected.
- **Status:** Accepted on 4 December 2026 and implemented on `feat/ai-search-visibility`. Not yet deployed. The `html_handling` change takes effect on the next deploy. Hydration was checked in Chrome on 4 December 2026 against a local production build: no hydration errors on any page (see STATUS.md).
