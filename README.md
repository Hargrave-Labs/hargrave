# Hargrave Labs website

The marketing site at [hargravelabs.com](https://hargravelabs.com), the Christmas giveaway at `/giveaway`, and the client portal at [app.hargravelabs.com](https://app.hargravelabs.com).

## Stack

- React 19, TypeScript, Vite 8, Tailwind CSS 4
- GSAP (ScrollTrigger) and Framer Motion for motion; everything respects reduced motion
- React Router 7
- Deployed as a Cloudflare Worker with static assets (`wrangler.jsonc`, single-page mode)
- Sanity for portfolio content (`studio/`), Supabase for the client portal (`supabase/`)
- Forms post to the `hargrave-forms` Worker (code in the `hargrave-twenty` repo), which checks Turnstile and writes into Twenty CRM
- Cloudflare Web Analytics, the free cookieless beacon, for visits and page speed (`src/config/analytics.ts`); it costs no Worker requests

## Commands

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check and build to dist/
npm run lint
npm run preview   # build, then serve with wrangler dev
npm run deploy    # build and deploy to Cloudflare (production)
```

## Where things live

```
src/
  pages/        Home, Giveaway, GiveawayTerms, Privacy, NotFound
  sections/     The home page's sections: Hero, About, ServicesCardPeel, Portfolio, Contact
  components/   layout (Navbar, Footer), ui (the design system), forms, contact, giveaway
  config/       site.ts (name, phone, email, nav), contact.ts, giveaway.ts (dates, endpoints, keys)
  lib/          form logic and helpers
  portal/       the client portal (Supabase auth, change requests)
public/         favicon, robots.txt, sitemap.xml, og/ (link-preview images)
```

## SEO and link previews

The site renders in the browser, and link scrapers don't run JavaScript, so each page's head is written at build time:

- `index.html` holds the home page's title, description, canonical and Open Graph tags between the `route-head` markers, plus the business's JSON-LD.
- `vite.config.ts` (`ROUTE_HEADS`) writes a copy of `index.html` for each other page with its own head. Add a page there when it needs its own title or preview image.
- `public/sitemap.xml` lists real paths only (no `#section` links). Update it when a page is added or removed.

## Configuration

Copy `.env.example` to `.env.local`. Production values for the forms (endpoints, Turnstile site key) are set in `src/config/`; local builds point them at mocks through the `VITE_*` variables described in `.env.example`.

Cloudflare Web Analytics uses hargravelabs.com's token, set in `src/config/analytics.ts` (it's public, since every tracked page prints it; `VITE_CF_WEB_ANALYTICS_TOKEN` overrides it). The beacon loads on hargravelabs.com and www only, never on localhost, the workers.dev previews or the client portal. In the Cloudflare dashboard the site must stay on "Enable with JS Snippet installation": the automatic setup would add a second beacon and, on the free plan, would also run on the portal. The privacy policy's analytics wording follows the token; with none, it says the site runs no analytics.

## Design

Read `DESIGN.md` and `.impeccable.md` before changing anything visual. House rules: no eyebrows above headings, no status tags or pills, no horizontal scrolling marquees.
