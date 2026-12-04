# Product

<!-- impeccable:product-schema 1 -->

<!-- Written by Claude via `impeccable init` on 2026-12-04. Chris asked Claude to answer the init
     interview itself, so facts not stated by Chris are marked "(inferred)" or "(Claude's call)".
     Sources: the repo, Hargrave Labs' company/client/project notes, the Sellbird outreach config,
     and Chris's answers in chat on 2026-12-04. Confirm or correct anything marked. -->

## Platform

web

## Users

- **Primary: owner-operators of small trade businesses anywhere in Australia.** Electricians, plumbers, roofers, locksmiths, mechanics and auto electricians, panel beaters, air-con installers and landscapers, with 1 to 20 staff. Most arrive from a cold email or cold call by Chris, or from Google. They usually read the site on a phone between jobs. Their job is to decide, in a minute or two, whether a monthly website from people they've never heard of is real, what it costs and what they get. (inferred from the outreach campaign)
- **Secondary: other small businesses** that want a website or AI automation (n8n workflows): replying to enquiries, quotes, reminders, invoices. (inferred from the service pages)
- **Existing clients** sign in to the client portal at app.hargravelabs.com (`/portal`).

## Product Purpose

Hargrave Labs is a two-person studio: Chris Patrick in Perth and Jas Bhasin in Melbourne. It designs and builds custom websites and AI automations. The marketing site exists to turn a visitor into a booked free 30-minute call or an enquiry. Success means a tradie who arrived sceptical leaves knowing exactly what they'd pay, what they'd get and how to start, and then books.

## Positioning

- A custom site, not a template, with no upfront cost.
- A flat monthly price, and the client owns the site after 12 months.
- On $79 the client edits their own photos and text with a simple editor (CMS). On $99, up to 1 hour of changes a month is done for them.
- The Google Business Profile setup is part of the build.
- The two founders do the work themselves, so there are no account managers or offshore hand-offs. (inferred)

## Operating Context

- **How visitors arrive:** cold email (Sellbird, from hargravelabs@gmail.com) and cold calls about a free homepage mock-up, Google search, and AI answer engines.
- **Contact:** the contact form (Web3Forms), phone +61 469 726 872, and email hargravelabs@gmail.com.
- **Most visitors are on a phone.** (inferred)
- **Copy is in Australian English.** Use British/Australian spelling ("optimise", "specialise").

## Capabilities and Constraints

- **Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, GSAP (ScrollTrigger) and Framer Motion, with React Router in library mode. Every public route is prerendered to static HTML at build time (DECISIONS.md D1). It deploys as a Cloudflare Worker with static assets. Portfolio projects come from Sanity, and the portal runs on Supabase.
- **Website pricing** (confirmed by Chris, 2026-12-04; source of truth `src/data/pricing.ts`):
  - **Website:** $79 a month.
  - **Website + service pages:** $99 a month (its own page for each main service).
  - **Upfront:** $0 on both plans.
  - **Ownership:** the site belongs to the client after 12 monthly payments. After that, they can stay month to month for hosting and changes.
  - **GST:** none. Hargrave Labs is not registered for GST.
  - **Website ($79):** comes set up with a simple editor (CMS) so the client changes their own photos and text. It does not include changes done for them.
  - **Website + service pages ($99):** adds its own page for each main service and up to 1 hour of changes a month done for them (Chris, 2026-12-04).
  - **Quoted on top:** online booking, changes beyond the plan (Claude's assumption; confirm), web apps and AI automation.
  - **No launch or discount offer.** The old "first five clients half price" offer is deleted.
- **Cancelling:** no lock-in. Clients can cancel any time with 30 days' notice. If they cancel inside the first 12 months, they can keep the site by paying the months left on the plan; otherwise the site comes down. (Claude's call, delegated by Chris on 2026-12-04; confirm.)
- **Never invent numbers or claims.** No project counts, retention, results percentages, speed scores, testimonials or reviews.

## Brand Commitments

- **Name:** Hargrave Labs, with the HL monogram (`src/components/ui/HLMark.tsx`).
- **Existing identity on file:** dark rounded "glass" sections on a near-white page, an emerald accent (`#34D399`), Inter for text, and Instrument Serif for the home hero headline. (This records what exists; new-work decides how far a surface follows it.)
- **Voice:** plain, direct, friendly and Australian. Short sentences. No hype, no em dashes in outreach.
- **Places:** Perth and Melbourne appear as where we're based. The site serves all of Australia.

## Evidence on Hand

- **Two clients** as of December 2026. Portfolio items live in Sanity (`getPortfolioProjects`), plus `public/mirari-screenshot.png` and `public/portfolio-video-1.webp`.
- **None of these exist, so future work must not fabricate them:**
  - testimonials or reviews
  - case-study numbers
  - client logos
  - awards
  - years-in-business claims
  - "trusted by" counts

## Product Principles

1. **The price is the pitch.** State it plainly and early, with the terms that matter (upfront, ownership, cancelling) beside it, never hidden behind a call.
2. **True and specific beats impressive.** Every claim must be something we do or can show. With two clients, the offer's terms are our proof.
3. **Built for the tradie on a phone.** Short words, big tap targets, and the next step always in reach.
4. **No surprises.** What's included, what costs extra and what happens when you leave are all written down.

## Accessibility & Inclusion

WCAG 2.2 AA as the floor: readable contrast on dark sections, 44px tap targets, and visible focus. Respect `prefers-reduced-motion`: `src/hooks/useGSAP.ts` already skips animations and reveals the content. (inferred)
