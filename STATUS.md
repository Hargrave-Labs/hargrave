# STATUS — Hargrave Labs website

Started 4 December 2026. Earlier history is in `git log`.

## Recent changes

- **2026-12-04:**
  - **Prerendering added.** `npm run build` now writes full HTML for `/`, `/privacy`, `/contact`, `/services/websites` and `/services/ai-automation` to `dist/<route>/index.html`. Each file has the page's text, title, meta, canonical and Open Graph tags, and its JSON-LD, and the browser hydrates it. Cloudflare `html_handling` is now `drop-trailing-slash` (DECISIONS.md D1).
  - **Checks run:** build, TypeScript and ESLint are clean.
  - **Browser check (local `wrangler dev` of the production build, Chrome):**
    - All five pages hydrate with no console errors. Each has one title, one description and one canonical, plus its JSON-LD.
    - The home intro plays from the start on a fresh session. The hero clock, the aurora, the scroll reveals and the FAQ open/close work as before.
    - `/privacy` returns 200, and `/privacy/` redirects to it.
    - Unknown paths and `/portal/*` get the home page's HTML, which is cleared and rendered from scratch. The portal itself needs the Supabase variables in `.env`, so it can't load in a local build (same on `main`).
  - **Not yet done:** deployment. After merging: run the Rich Results Test on `/` and `/services/websites`, and submit `sitemap.xml` in Search Console.
