# Hargrave Labs website

The marketing site at [hargravelabs.com](https://hargravelabs.com) and the client portal at [app.hargravelabs.com](https://app.hargravelabs.com).

The Christmas giveaway (`/giveaway` and `/giveaway/terms`) was archived in December 2026: both addresses redirect to the home page (`public/_redirects`), and its code is in git at the tag `archive/christmas-giveaway-2026`.

## Stack

- React 19, TypeScript, Vite 8, Tailwind CSS 4
- GSAP (ScrollTrigger) and Framer Motion for motion; everything respects reduced motion
- React Router 7
- Deployed as a Cloudflare Worker with static assets only (`wrangler.jsonc`, single-page mode). There is no Worker script, so the site uses none of the account's free-plan Worker requests (100,000 a day): static asset requests are free and unlimited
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
  pages/        Home, CaseStudy (/work/:slug), Privacy, NotFound
  sections/     The home page's sections: Hero, About, ServicesCardPeel, Portfolio, Contact
  components/   layout (Navbar, Footer), ui (the design system), forms (steps, Turnstile), contact, work (looping clips, device frames)
  config/       site.ts (name, phone, email, nav), contact.ts (endpoint, Turnstile and Web3Forms keys), analytics.ts
  data/         work.ts: the case studies as bundled copy, the fallback when Sanity has nothing
  lib/          form logic and helpers; work.ts loads the portfolio (Sanity first, bundled copy second)
  portal/       the client portal (Supabase auth, change requests)
public/         favicon, robots.txt, sitemap.xml, _headers (cache rules), _redirects, og/ (link-preview images), work/<slug>/ (the case-study posters)
```

## Portfolio and case studies

Each project on the home page is a muted clip of the site's intro settling on its hero, recorded at iPad size and played once in a tablet frame under its title, shaped to the clip so the site shows whole: upright on phones and tablets, on its side on desktop screens (a second clip, recorded on the iPad held sideways). It starts on its own once half the card is on screen, holds the hero, and plays again when the visitor scrolls away and back; the cards have no play or pause button. It links to a case study at `/work/<slug>`: the laptop-size intro full-bleed (also played once), the brief, why it looks the way it does, and a walkthrough of the site in looping laptop and phone clips.

- In Sanity Studio (`studio/`), a portfolio project needs a title, slug, description, the hero video (MP4 or WebM, about 1600x1000) and its poster. The card video (iPad, 820x1180) and its poster, the sideways card video (iPad on its side, 1180x820) and its poster, a portrait hero cut for phones (720x1558) and the live site's address are optional; without a card video the card plays the hero video in a laptop frame. The case-study fields (brief, built, stack, year, theme, theme notes, walkthrough chapters) are on the second tab.
- The site reads Sanity first. A project whose video hasn't been uploaded yet, or any project when Sanity can't be reached (an error, or no answer within 4 seconds), uses its entry in `src/data/work.ts` (a project with neither is left off until it has a video). Empty case-study fields in Sanity are filled from that entry when the slug matches.
- Every clip is a Sanity file asset, served by Sanity's CDN, the bundled entries included: they point at files already uploaded to the `production` dataset, and keep their posters in `public/work/<slug>/`. Sanity's CDN answers byte-range requests, which Safari needs before it will play a video; Cloudflare's static assets don't, so clips never go in `public/`. Don't delete those uploads from the Studio's media library while `src/data/work.ts` points at them.
- Capacity: Sanity's free plan includes 100 GB of bandwidth a month, and its quotas are hard caps: past one, Sanity restricts what it covers until the 1st of the next month (UTC). Bandwidth covers the clips and the portfolio content alike. Every home page visit downloads both card clips in the background, about 1.2 MB, whether or not the visitor scrolls to them; a full case study adds about 13 MB (Mirari) to 18 MB (MT Entertainment). So 100 GB is roughly 80,000 home page visits a month, or about 5,000 to 7,000 that each go on to a full case study. Usage is under Sanity's project settings.
- Clips should be short (about 6 seconds for the card, 8 for the hero, up to 20 for a walkthrough chapter), silent, H.264 MP4 with the moov atom at the front (`-movflags +faststart`). The card and hero clips are the intro and the settled hero only, no scrolling, since they play once and stop on their last frame; their poster is that last frame, which is what visitors who prefer reduced motion see (on a card, instead of the clip). While a clip is wanted but not yet playing, a spinner shows on its screen.
- If a clip fails to load, or hasn't started 6 seconds after it came into view, a still covers it and its button and spinner go. The still is a static file in `public/work/<slug>/` served by Cloudflare, never a Sanity image, so it still shows when Sanity is over its cap: a project from Sanity takes its stills from the bundled entry with the same slug. A new project wants its posters in `public/work/<slug>/` and a bundled entry for the same reason. When Sanity is over its cap the content falls back to the bundled copy too, so the portfolio and case studies still read whole, with stills in place of every clip.
- The card clips download in the background once the home page has loaded and gone idle, so they play straight away when the visitor reaches them (skipped when the browser asks to save data or is on 2G). That download needs the page's origin in Sanity's CORS list; elsewhere, such as a preview deploy, the clips load when they come into view instead.
- A new case study wants a line in `public/sitemap.xml` and an entry in `ROUTE_HEADS` (below) for its link preview.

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
