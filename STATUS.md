# STATUS — Hargrave Labs website

Started 4 December 2026. Earlier history is in `git log`.

## Recent changes

- **2026-12-04 (latest):**
  - **`/pricing` rebuilt with the impeccable and taste skills.** Chris said the first version looked AI-made.
    - **Init:** `impeccable init` wrote `PRODUCT.md`, answered by Claude at Chris's request; delegated facts are marked.
    - **Brief:** the page brief and direction contract are in `.impeccable/surfaces/src-pages-pricing-tsx.md`.
    - **Structure:** the page answers a tradie's questions in order. Ruled lists, no cards, badges, ticks, icons or glow. Prices are in Instrument Serif. One flat dark band for the quoted extras, and a tap-or-drag 12-payment ownership track that shows what keeping the site costs.
    - **Review:** impeccable's finish reviewer asked for 8 fixes, and all were applied.
  - **Pricing terms:**
    - No GST.
    - No lock-in: 30 days' notice. Inside 12 months the client keeps the site by paying the months left, otherwise it comes down. (This was Claude's call; Chris to confirm.)
    - Booking and a content editor are quoted on top.
    - The launch offer is deleted.
    - Source of truth: `src/data/pricing.ts`. The FAQ reads its prices and terms from there.
- **2026-12-04 (later):**
  - **Pricing page and copy changes.**
    - **New `/pricing` page:** two website plans ($79 and $99 a month, $0 upfront, 12 months, then the site is the client's), plus quoted custom work, the launch offer, what's included, pricing questions and Offer JSON-LD. Plans and terms live in `src/data/pricing.ts`.
    - **Navigation:** Pricing is in the nav and footer. Nav links can now be page links as well as `#section` links.
    - **Australia-wide:** titles, descriptions, headings and `areaServed` now say "across Australia". Where we're based (Perth and Melbourne) stays as a fact.
    - **Numbers removed:** the invented stats and claims are gone ("50+ Projects Delivered", "98% Client Retention", "34% Avg. Cost Reduction", "60% reduction… 3x faster", "90+ Lighthouse scores"). The stats strip now shows the offer's terms.
    - **FAQ:** rewritten for the plans. It answers what's included, what happens after 12 months, and changes done for you. It now asks whether we work "anywhere in Australia".
  - **Checks run:** build, TypeScript and ESLint are clean, and all six routes are prerendered. In Chrome, `/pricing` renders at desktop and 390px widths with no console errors or sideways scrolling, and the nav Pricing link opens the page.
  - **Open questions for Chris and Jas:**
    - GST: whether the prices include it.
    - What happens if a client cancels inside the 12 months.
    - Whether booking costs extra, as the FAQ now says.
- **2026-12-04:**
  - **Prerendering added.** `npm run build` now writes full HTML for `/`, `/privacy`, `/contact`, `/services/websites` and `/services/ai-automation` to `dist/<route>/index.html`. Each file has the page's text, title, meta, canonical and Open Graph tags, and its JSON-LD, and the browser hydrates it. Cloudflare `html_handling` is now `drop-trailing-slash` (DECISIONS.md D1).
  - **Checks run:** build, TypeScript and ESLint are clean.
  - **Browser check (local `wrangler dev` of the production build, Chrome):**
    - All five pages hydrate with no console errors. Each has one title, one description and one canonical, plus its JSON-LD.
    - The home intro plays from the start on a fresh session. The hero clock, the aurora, the scroll reveals and the FAQ open/close work as before.
    - `/privacy` returns 200, and `/privacy/` redirects to it.
    - Unknown paths and `/portal/*` get the home page's HTML, which is cleared and rendered from scratch. The portal itself needs the Supabase variables in `.env`, so it can't load in a local build (same on `main`).
  - **Not yet done:** deployment. After merging: run the Rich Results Test on `/` and `/services/websites`, and submit `sitemap.xml` in Search Console.
