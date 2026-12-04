---
name: Hargrave Labs
description: Two-person web and automation studio; near-white pages, inset dark bands, an emerald signal.
colors:
  emerald-signal: "#00d492"
  emerald-pale: "#5ee9b5"
  aurora-teal: "#009689"
  aurora-teal-deep: "#00786f"
  emerald-deep: "#00bc7d"
  emerald-ink: "#007a55"
  emerald-link-hover: "#009966"
  paper: "#fafbfa"
  paper-tint: "#f5f5f7"
  ink: "#18181b"
  body-ink: "#3f3f46"
  ink-secondary: "#52525b"
  ink-muted: "#71717a"
  rule: "#e4e4e7"
  rule-strong: "#d4d4d8"
  night: "#050706"
  night-band: "#0a0b0a"
  night-hero: "#080a09"
  bone: "#f4f5f2"
typography:
  display:
    fontFamily: "'Instrument Serif', 'Times New Roman', Georgia, serif"
    fontSize: "clamp(2.8rem, 7.2vw, 7.3rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.018em"
  figure:
    fontFamily: "'Instrument Serif', 'Times New Roman', Georgia, serif"
    fontSize: "clamp(3.5rem, 8vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.85
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5.5vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 300
    lineHeight: 1.6
  lead:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 300
    lineHeight: 1.625
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
rounded:
  segment: "3px"
  control-inner: "12px"
  control: "16px"
  card: "24px"
  band: "40px"
  pill: "9999px"
spacing:
  inset: "16px"
  container: "24px"
  container-lg: "32px"
  row: "24px"
  section: "80px"
  section-lg: "112px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "#27272a"
  button-on-dark:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.night-band}"
    rounded: "{rounded.pill}"
    padding: "14px 28px"
  button-on-dark-hover:
    backgroundColor: "#ffffff"
  dark-band:
    backgroundColor: "{colors.night-band}"
    textColor: "#ffffff"
    rounded: "{rounded.band}"
    padding: "64px 24px"
  plan-switch:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "4px"
  plan-switch-active:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.control-inner}"
    height: "56px"
  card-work:
    backgroundColor: "#ffffff"
    rounded: "{rounded.card}"
    padding: "24px"
  input-underline:
    textColor: "{colors.ink}"
    padding: "12px 0"
---

# Design System: Hargrave Labs

## Overview

**Creative North Star: "The Studio Ledger"**

A quiet near-white page (paper, #fafbfa) carries the words, and dark rounded bands carry the moments that matter: the home hero, the services block, the quoted extras, the footer. Each band is inset 16px from the viewport edge and has 40px corners. Type is Inter throughout, set heavy and tight for headings and light for body. Instrument Serif is the one display voice, used at large sizes only. Emerald is a signal colour for state and progress. It is never used as a ground.

The system has two finishes, and the build records both. The older pages (home, service pages, footer) give their dark bands grain overlays, vertical gradients and faint emerald blur glows, put content in gradient cards with deep shadows, and float a frosted pill nav over the page. The /pricing page (December 2026) strips the same world back to flat dark bands, hairline rules and no cards. That split is recorded under Elevation & Depth and Components and is left unresolved.

**Key Characteristics:**
- Near-white paper ground with zinc ink; dark used only as inset, round-cornered bands.
- Inter 600 headings with tight negative tracking; Inter 300 body copy.
- Instrument Serif only for the home hero headline and for price figures.
- Emerald marks focus, hover, links and progress; it never fills a section or a button.
- Every primary action is a fully rounded pill.

## Colors

Zinc greys and near-blacks with a faint green cast, plus one emerald signal.

### Primary
The site's green is Tailwind 4's `emerald-*` ramp, written as utility classes. These are the values the pages actually render (Tailwind 4 defines them in OKLCH; the hex below is the sRGB conversion).

- **Emerald Signal** (emerald-signal): `emerald-400`, #00d492. The brand green. It is the solid fill for status dots and progress on the home services cards, and the accent text on dark sections (`text-emerald-400`, the most-used green on the site).
- **Emerald Pale** (emerald-pale): `emerald-300`, #5ee9b5. Accent text on dark grounds, such as the full stop after the hero headline.
- **Emerald Deep** (emerald-deep): `emerald-500`, #00bc7d. Every 2px focus outline (`outline-emerald-500`), and border accents on dark cards.
- **Emerald Ink** (emerald-ink): `emerald-700`, #007a55. Emerald as text on paper ("The site is yours", the "12th payment: yours" label). The only emerald dark enough for text on the light ground.
- **Emerald Link Hover** (emerald-link-hover): `emerald-600`, #009966. Hover colour for inline links and contact values on light sections (FAQ answers, Contact).

- **Aurora Teal** (aurora-teal): `teal-600`, #009689. The home hero's aurora is the green visitors remember. It renders as a teal at about hue 172 (mid-tones #2b786e to #4da79b), not the emerald of the small accents. `teal-600` is the nearest defined colour to it (CIE ΔE about 10, against 33 to 39 for the emerald values) and holds 3.5:1 against paper, so a fill in it reads as the hero's colour on a light page. It fills the paid months on the /pricing ownership track.
- **Aurora Teal Deep** (aurora-teal-deep): `teal-700`, #00786f. Matches the hero's mid-tone (ΔE about 5). Used for the completed (owned) track and the "The site is yours" text (5.2:1 on paper).
- **Rule for large green fills on paper:** use the aurora teals. The emerald-300 and emerald-400 values read as pale mint at size on a light ground and don't match the hero.

**Drift: the `--color-accent-*` tokens.** `src/index.css` also declares `--color-accent-400/500/600` as #6ee7b7, #34D399 and #10b981. Those are Tailwind 3's emerald values, which are paler and greyer than what the site renders. They are used only by `.label-style` (the small uppercase labels). Do not build with them: use the `emerald-*` utilities above. Aligning the tokens to the Tailwind 4 values, or deleting them, is an open cleanup.

### Neutral
- **Paper** (paper): `--color-surface`, the page ground on every route.
- **Paper Tint** (paper-tint): the slightly cooler ground of the rounded About and Contact sections on the home page.
- **Ink** (ink): every heading (global h1–h6 rule) and the primary pill button.
- **Body Ink** (body-ink): the root text colour on `html`.
- **Ink Secondary** (ink-secondary): lead paragraphs, plan summaries and meta text on /pricing.
- **Ink Muted** (ink-muted): small meta ("a month", the copyright line), FAQ answers and older-page secondary text.
- **Rule** (rule): hairline section dividers and FAQ row rules.
- **Rule Strong** (rule-strong): the ruled price rows and included-items list on /pricing, used at 80% opacity, and the plan-switch outline.
- **Night** (night): `--color-brand-950`, the top of the older `.section-dark` gradient and the service-page CTA.
- **Night Band** (night-band): the flat /pricing extras band and the bottom of the `.section-dark` gradient.
- **Night Hero** (night-hero): the home hero's base under the aurora shader.
- **Bone** (bone): the hero serif headline and the light pill button on dark grounds.

On dark grounds, text runs as white at stepped opacity: 100% for headings, about 55–65% for body, and 15% (/pricing) or 8–10% (older pages) for rules.

### Named Rules
**The Signal, Not Surface Rule.** Emerald marks state (focus, hover, link, progress, ownership). No section, card or button is filled with it.

**The Two Grounds Rule.** The page is paper. Dark appears only as a band with 40px corners, inset 16px from the viewport edge. It never runs full-bleed.

## Typography

**Display Font:** Instrument Serif (with 'Times New Roman', Georgia, serif), weight 400 only
**Body Font:** Inter (with system-ui, sans-serif), weights 300–700 loaded

**Character:** A tight, heavy grotesk for everything a visitor reads, and one upright editorial serif for statements and numbers.

### Hierarchy
- **Display** (Instrument Serif 400, 2.6rem on mobile up to clamp(2.8rem, 7.2vw, 7.3rem), line-height 1.03): the home hero headline only, in bone on night, revealed line by line.
- **Figure** (Instrument Serif 400, clamp(3.5rem, 8vw, 6rem), line-height 0.85, tabular numerals): plan prices on /pricing. The ownership result uses the same face at clamp(3rem, 6vw, 4.5rem).
- **Headline** (Inter 600, clamp(2.5rem, 5.5vw, 4.25rem), line-height 1.02, -0.04em): the /pricing h1 and closing heading. Service-page h1s step through 2.25rem, 3rem and 3.75rem.
- **Title** (Inter 600, 1.875rem → 2.25rem → 3rem across breakpoints, line-height 1.05, -0.04em to -0.05em): section headings. On /pricing the question headings cap at 2.75rem with -0.035em.
- **Body** (Inter 300, 1rem, line-height 1.6): inherited from `body`. Measures are capped at 40–58ch.
- **Lead** (Inter 300, 1.125rem, relaxed): intro paragraphs under headings.
- **Label** (Inter 400, 0.875rem): units ("a month"), the "Or ring" line beside the CTA, footer links.

### Named Rules
**The Serif Speaks Twice Rule.** Instrument Serif is used for the hero statement and for figures, and nothing else: no body copy, labels or UI.

**The Tight Heading Rule.** Headings are Inter 600 with tracking between -0.025em (small) and -0.05em (large), line-height 1.02–1.15, and `text-wrap: balance`.

## Layout

A single container (max 1600px, 24px side padding, 32px from lg) sits inside sections inset 16px from the viewport. Section rhythm is 80px vertical padding, rising to 112px at lg. /pricing uses 112–144px around the ownership section. Content is left-aligned on /pricing and on service-page heroes. The FAQ and the service-page closing CTA centre their headings. Lists on /pricing are grids of ruled cells: one column on mobile, two at sm, four at lg for the included items. The ownership section splits five and six columns of a 12-column grid. Mobile collapses everything to one column, and every interactive target is at least 44px tall.

## Elevation & Depth

Hybrid, split by page generation. Light sections are flat. Depth on the older pages comes from dark gradient bands with a fractal-noise grain overlay (4% opacity below lg, 15% from lg), 3–4% emerald blur blobs, and gradient cards with large soft shadows. /pricing conveys depth only by the change from paper to a flat night band. Its single shadow sits on the draggable track handle.

### Shadow Vocabulary
- **Hover lift** (`box-shadow: 0 12px 40px -10px rgba(0,0,0,0.2)` with translateY(-4px), fine pointers only): linked portfolio cards.
- **Dark card** (`box-shadow: 0 25px 60px -15px rgba(0,0,0,0.5)`): service-page content cards on night (older pages).
- **Floating nav** (Tailwind `shadow-lg`, black at 8% on light and 20% on dark): the frosted pill navbar.
- **Handle** (`box-shadow: 0 2px 6px rgba(0,0,0,0.18)`): the ownership-track thumb.

### Named Rules
**The Flat Ground Rule.** Content on paper sits flat. Shadow is reserved for things that float or move: the nav, a draggable handle, a linked card on hover.

## Shapes

Generous rounding everywhere except the content itself. Dark bands and tinted sections take 40px corners. Older content cards take 24px. Segmented controls take 16px outside and 12px inside. Buttons and nav links are full pills. The ownership track's 12 segments use 3px corners. On /pricing, structure comes from 1px horizontal rules rather than boxes.

## Components

### Buttons
- **Shape:** full pill (9999px).
- **Primary:** ink fill with white Inter 500 text at 0.875rem, 48px minimum height, 28px side padding, trailing 16px arrow. Used on /pricing, the Contact submit and the nav "Get in Touch" on light.
- **On dark:** bone or white fill with night text (hero, service-page CTA, nav over dark sections).
- **Hover / Focus:** fill steps one grey (zinc-800 / white / zinc-100); /pricing adds a 1px lift. A global press feedback scales links and buttons to 0.97 on `:active`. Focus is a 2px emerald-deep outline offset 4px. The hero pill is magnetic on fine pointers (up to 6px).
- **Text link:** underlined at 1px with 5px offset; the decoration rises from 25% to full ink on hover (30% to full white on dark).

### Cards / Containers
- **Corner Style:** 24px (older pages only).
- **Background:** zinc-900 to zinc-950 gradient on night (service pages), or white with a rule-strong border (portfolio links).
- **Shadow Strategy:** dark card / hover lift (see Elevation).
- **Internal Padding:** 24px, 32px from lg.
- /pricing has no cards; its equivalent is the ruled cell (1px top rule, 24px vertical padding, medium-weight term over a secondary-ink line).

### Inputs / Fields
- **Style:** underline only. Transparent ground, 1px rule bottom border, 12px vertical padding, 0.875rem ink text.
- **Focus:** bottom border shifts to ink; no ring or glow.

### Navigation
- **Home page:** a fixed, frosted, full-width pill (56px tall, `backdrop-blur-xl`, white at 70% with a rule border on light, white at 12% on dark) that recolours by the section beneath it. Links are 0.875rem pills with a 6% ink wash when active. Mobile opens a full-screen white-at-95% sheet with 1.5rem light links.
- **/pricing and service pages:** no floating nav; a static header holds the HL monogram and wordmark (Inter 600, -0.03em), and /pricing adds the phone number as a link on the right.

### Price Row (signature, /pricing)
A full-width ruled row: plan name (Inter 600, 1.25–1.5rem) and a one-line summary on the left, the price in the serif figure style right-aligned with "a month" beneath. Rows stack between rule-strong hairlines.

### Ownership Track (signature, /pricing)
A two-option segmented plan switch above twelve 48px segments in a 12-column grid. Paid months fill aurora-teal (`teal-600`), all twelve fill aurora-teal-deep (`teal-700`), the hover preview is `teal-600` at 20%, and unpaid months are rule grey. A white 32px thumb with a 2px ink border sits on the edge of the last paid month. The whole bar is the hit area, backed by a visually hidden range input. The result reads below a rule in the figure serif, with a 0.35s ease-smooth enter that is skipped under reduced motion.

### FAQ Row
A native `<details>` between rule hairlines: an Inter 500 question at 1–1.125rem and a 32px round plus that rotates 45° when open and turns emerald on hover.

## Do's and Don'ts

### Do:
- **Do** set the page on paper (#fafbfa) and put dark content in an inset band with 40px corners (16px from the edge).
- **Do** use Instrument Serif only for a hero statement or a figure, with tabular numerals for prices.
- **Do** make the primary action an ink pill at least 48px tall, with a trailing arrow when it navigates.
- **Do** give every interactive element the 2px emerald focus outline, offset 2–4px.
- **Do** use emerald-ink (`emerald-700`, #007a55) when emerald must be read as text on paper.
- **Do** gate motion on `prefers-reduced-motion`: content is never hidden waiting for an animation.

### Don't:
- **Don't** fill a section, card or button with emerald; it is a signal colour.
- **Don't** run a dark band full-bleed or square its corners.
- **Don't** set body copy, labels or UI in Instrument Serif.
- **Don't** put small uppercase tracked labels (the 11px `label-style`) above headings on new surfaces; they are a carried defect, not a house style.
- **Don't** set text in zinc-400 or lighter on paper; it fails AA contrast.
