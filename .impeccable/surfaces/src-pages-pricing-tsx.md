---
version: 1
slug: "src-pages-pricing-tsx"
primary_target: "src/pages/Pricing.tsx"
related_targets: ["src/data/pricing.ts"]
---

# Surface brief: /pricing

## Scope and mode

- **Route:** `/pricing` (`src/pages/Pricing.tsx`, with plan data in `src/data/pricing.ts`).
- **Visitor mode:** Persuade.
- **Replaces:** the first pricing page, which Chris rejected on 2026-12-04 as looking AI-generated. It used three tier cards, a glow, a "Recommended" badge, tick lists, an icon-tile grid and eyebrow labels.

## Audience, job, action

- **Audience:** a tradie or small-business owner, usually on a phone, often arriving from Chris's cold email or call.
- **Job:** work out what it costs, what they get, what's extra, and what happens if they leave.
- **Action:** book a free 30-minute call (`/contact`), or ring 0469 726 872.

## Proof and content

Only the facts in PRODUCT.md and `src/data/pricing.ts`:
- $79 and $99 a month
- $0 upfront, and no GST
- yours after 12 payments
- the cancellation terms
- quoted extras: booking, content editor, web apps, AI automation

There are no testimonials, figures or badges.

## Constraints

- **Stays in the site's world:** Inter, Instrument Serif, emerald, the dark rounded band, the HL mark.
- **Prerendered:** the page must render identically on the server and the client (no `Date` or `window` in render).
- **Reduced motion:** the page must still work with `prefers-reduced-motion`.
- **Touch:** 44px tap targets.

## Memorable moment

The ownership track. Pick a plan, drag to the month you'd leave, and it shows the real dollar figure to keep the site, or that the site is already yours.

## Unresolved

- The cancellation policy is Claude's call, delegated by Chris. It needs his confirmation.
- The page states there's no GST, per Chris.

## Direction contract

**THESIS.** Pricing told as the questions a tradie asks on the phone, in the order they ask them, each answered with the real number. This page refuses three equal tier cards with a featured badge, ticks and a glow.

**OWN-WORLD.** The site's world cut back to its working parts:
- a near-white ground (#fafbfa) with zinc-900 ink
- one flat dark band (#0a0b0a) for the quoted extras
- zinc-200 hairline rules as the only structure
- Inter for words, and upright Instrument Serif for figures only
- emerald only on interactive state and the ownership track

No cards, icons, glow, grain or gradients.

**STORY.** In the first screen the visitor sees both prices and the terms. They then learn what every plan includes and what is quoted. They drag the track to see what leaving costs, then book or ring.

**FIRST VIEWPORT.** Logo at top left; the phone number at top right as a link. A left-aligned h1 of about 56px names the buyer and the price. Two full-width ruled rows follow: the plan name and one line on the left, the price in serif at about 88px on the right. Then one terms line, and the primary "Book a free 30-minute call" button with the phone beside it.

**FORM.** A questions-in-order page: candidate 7 of 7, dealt as the lead, seed c837faf0. The signature interaction is the 12-month ownership track.

**FINISH.** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
