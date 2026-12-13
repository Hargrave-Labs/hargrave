# Hargrave Labs website

The marketing site at [hargravelabs.com](https://hargravelabs.com), the Christmas giveaway at `/giveaway`, and the client portal at [app.hargravelabs.com](https://app.hargravelabs.com).

## Stack

- React 19, TypeScript, Vite 8, Tailwind CSS 4
- GSAP (ScrollTrigger) and Framer Motion for motion; everything respects reduced motion
- React Router 7
- Deployed as a Cloudflare Worker with static assets only (`wrangler.jsonc`, single-page mode). There is no Worker script, so the site uses none of the account's free-plan Worker requests (100,000 a day): static asset requests are free and unlimited
- Sanity for portfolio content (`studio/`), Supabase for the client portal (`supabase/`)
- Forms post to the `hargrave-forms` Worker (code in the `hargrave-twenty` repo), which checks Turnstile and writes into Twenty CRM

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
  pages/        Home, Giveaway, GiveawayTerms, CaseStudy (/work/:slug), Privacy, NotFound
  sections/     The home page's sections: Hero, About, ServicesCardPeel, Portfolio, Contact
  components/   layout (Navbar, Footer), ui (the design system), forms, contact, giveaway, work (looping clips, device frames)
  config/       site.ts (name, phone, email, nav), contact.ts, giveaway.ts (dates, endpoints, keys)
  data/         work.ts: the case studies as bundled copy, the fallback when Sanity has nothing
  lib/          form logic and helpers; work.ts loads the portfolio (Sanity first, bundled copy second)
  portal/       the client portal (Supabase auth, change requests)
public/         favicon, robots.txt, sitemap.xml, og/ (link-preview images), work/<slug>/ (the case-study posters)
```

## Portfolio and case studies

Each project on the home page is a muted, looping clip of the site loading into its hero, and links to a case study at `/work/<slug>`: the hero clip full-bleed, the brief, why it looks the way it does, and a walkthrough of the site in laptop and phone clips.

- In Sanity Studio (`studio/`), a portfolio project needs a title, slug, description, the card's video (MP4 or WebM, about 1600x1000) and its poster. A portrait cut for phones (720x1558) and the live site's address are optional. The case-study fields (brief, built, stack, year, theme, theme notes, walkthrough chapters) are on the second tab.
- The site reads Sanity first. A project whose video hasn't been uploaded yet, or any project when Sanity can't be reached, uses its entry in `src/data/work.ts` (a project with neither is left off until it has a video). Empty case-study fields in Sanity are filled from that entry when the slug matches.
- Every clip is a Sanity file asset, served by Sanity's CDN, the bundled entries included: they point at files already uploaded to the `production` dataset, and keep their posters in `public/work/<slug>/`. Sanity's CDN answers byte-range requests, which Safari needs before it will play a video; Cloudflare's static assets don't, so clips never go in `public/`. Don't delete those uploads from the Studio's media library while `src/data/work.ts` points at them.
- Capacity: Sanity's free plan includes 100 GB of bandwidth a month, and its quotas are hard caps: past one, Sanity restricts what it covers until the 1st of the next month (UTC). Bandwidth covers the clips and the portfolio content alike. A full case study downloads about 13 MB (Mirari) to 17 MB (MT Entertainment) of video, and the home page's two card clips about 1 MB, so 100 GB is roughly 6,000 full case-study visits a month, or far more visits that stop at the home page. Usage is under Sanity's project settings.
- Clips should be short (about 9 seconds for the card, up to 20 for a walkthrough chapter), silent, H.264 MP4 with the moov atom at the front (`-movflags +faststart`), with a poster taken from the settled hero frame. The poster is what visitors who prefer reduced motion see until they press play.
- A new case study wants a line in `public/sitemap.xml` and an entry in `ROUTE_HEADS` (below) for its link preview.

## SEO and link previews

The site renders in the browser, and link scrapers don't run JavaScript, so each page's head is written at build time:

- `index.html` holds the home page's title, description, canonical and Open Graph tags between the `route-head` markers, plus the business's JSON-LD.
- `vite.config.ts` (`ROUTE_HEADS`) writes a copy of `index.html` for each other page with its own head. Add a page there when it needs its own title or preview image.
- `public/sitemap.xml` lists real paths only (no `#section` links). Update it when a page is added or removed.

## Configuration

Copy `.env.example` to `.env.local`. Production values for the forms (endpoints, Turnstile site key) are set in `src/config/`; local builds point them at mocks through the `VITE_*` variables described in `.env.example`.

## Design

Read `DESIGN.md` and `.impeccable.md` before changing anything visual. House rules: no eyebrows above headings, no status tags or pills, no horizontal scrolling marquees.
