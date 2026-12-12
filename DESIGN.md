---
name: Hargrave Labs
description: AI automation and web engineering studio. Paper sections and rounded night bands, one emerald accent, a living aurora.
colors:
  aurora-emerald: "#34d399"
  emerald-glow: "#6ee7b7"
  emerald-deep: "#047857"
  emerald-focus: "#059669"
  paper: "#fafbfa"
  night: "#0a0b0a"
  ink: "#18181b"
  ink-raised: "#27272a"
  bone: "#f4f5f2"
  white: "#ffffff"
  graphite: "#52525b"
  pewter: "#71717a"
  field-stroke: "#d4d4d8"
  hairline: "#e4e4e7"
  night-lift: "rgba(255, 255, 255, 0.03)"
  night-field: "rgba(255, 255, 255, 0.04)"
typography:
  display:
    fontFamily: "Instrument Serif, Times New Roman, Georgia, serif"
    fontSize: "clamp(2.75rem, 6vw, 5rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.018em"
  display-hero:
    fontFamily: "Instrument Serif, Times New Roman, Georgia, serif"
    fontSize: "clamp(2.8rem, 7.2vw, 7.3rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.018em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  title-sm:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 300
    lineHeight: 1.625
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 300
    lineHeight: 1.625
  body-sm:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 300
    lineHeight: 1.625
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.2em"
rounded:
  band: "2.5rem"
  frame: "2rem"
  card: "1.5rem"
  control: "0.75rem"
  pill: "9999px"
spacing:
  page-inset: "16px"
  gutter: "24px"
  gutter-lg: "32px"
  card: "24px"
  card-lg: "32px"
  band-y: "80px"
  band-y-lg: "112px"
  section-y: "96px"
  section-y-lg: "128px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink-raised}"
  button-primary-night:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.night}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "48px"
  button-primary-night-hover:
    backgroundColor: "{colors.white}"
  text-link:
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    height: "44px"
  text-link-night:
    textColor: "{colors.white}"
    height: "44px"
  card-paper:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  card-night:
    backgroundColor: "{colors.night-lift}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  night-band:
    backgroundColor: "{colors.night}"
    textColor: "{colors.white}"
    rounded: "{rounded.band}"
  input-paper:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "48px"
  input-night:
    backgroundColor: "{colors.night-field}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "48px"
  icon-tile:
    backgroundColor: "{colors.white}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.control}"
    size: "40px"
  footer-heading:
    textColor: "{colors.emerald-deep}"
    typography: "{typography.label}"
  nav-bar:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "64px"
---

# Design System: Hargrave Labs

## Overview

**Creative North Star: "The Aurora Studio"**

The site is a studio with windows. The page itself is paper: a cool off-white ground where the reading happens, set in tight Inter with one emerald accent. Cut into that wall are rounded night bands, and behind every one of them the aurora is moving: a live WebGL shader in the hero, a drifting CSS glow with film grain in every other band. Paper is where a visitor reads; night is where they watch.

The mood is cinematic and technical. Cinematic because of the moments: the intro wordmark that shrinks and rounds its corners into the hero, the aurora that never stops drifting, the portfolio devices that tilt up out of the page as you scroll. Technical because of what fills the frames: browser wireframes, pipeline dashboards with live status, numbered four-step processes, all drawn in the same flat greys and emerald as the page around them. The craft is the proof: the site is also the portfolio.

The components hold back so the moments land. One pill per moment, secondary actions as underlined text, hairline cards with no shadows and no gradients. No eyebrows, no callouts, no badges: every heading stands on its own, and copy is short enough to read at a glance. Everything is left-aligned, everything uses the same few radii, and every surface is either paper or night, never a third thing.

**Key Characteristics:**
- Two grounds only, paper and night, alternating down the page.
- The aurora appears only on night: the hero shader and the glow inside each band.
- One accent hue (emerald); every other colour is zinc.
- Flat surfaces: hairline borders, no shadows, no gradient fills.
- Instrument Serif for each page's h1 and the intro wordmark; Inter for everything else.
- No eyebrows above headings, and no status callouts, badges or chips.
- Heroes that fit the first screen on every device, and nothing that scrolls sideways on its own.
- Motion that settles: reveals rise 16 to 24px over 0.8s and stop; nothing loops except the aurora.

## Colors

A monochrome zinc system with a single emerald voice, split across a light paper ground and a near-black night ground.

### Primary
- **Aurora Emerald** (#34d399): the brand's own green. It is the hue of the aurora shader and glow, the "Complete" and "Running" bars in the mockups, and the full stop after the hero headline.
- **Emerald Glow** (#6ee7b7): the accent on night. Focus rings and highlight text inside bands and the hero.
- **Emerald Deep** (#047857): the accent on paper. Footer column headings and the Client Login link, dark enough for AA on paper.
- **Emerald Focus** (#059669): the keyboard focus ring on paper (2px outline, 4px offset). On night the ring and field outlines use Emerald Glow.

### Neutral
- **Paper** (#fafbfa): the page ground, the footer and every section that is not a band.
- **Night** (#0a0b0a): the hero, every band, mockup interiors. Text on night is white at 65% for body, 55% for quiet meta, and Bone for headings.
- **Ink** (#18181b): headings on paper and the primary pill on paper.
- **Ink Raised** (#27272a): the primary pill's hover.
- **Bone** (#f4f5f2): headings on night and the night pill.
- **Graphite** (#52525b): body and lead text on paper.
- **Pewter** (#71717a): the lightest text allowed on paper (captions, meta, placeholders).
- **Field Stroke** (#d4d4d8): input borders on paper.
- **Hairline** (#e4e4e7): card borders, rules and dividers on paper. On night the equivalent is white at 10%.

### Named Rules
**The One Accent Rule.** Emerald is the only hue on the site. Status colours, traffic-light window dots and secondary brand colours are all replaced by zinc; window dots are zinc-300 on paper and white at 20% on night.

**The Aurora Window Rule.** The aurora only ever appears inside a night ground. Paper never carries a glow, a gradient wash or a tinted background.

**The Contrast Floor Rule.** Nothing on paper is lighter than Pewter (#71717a); nothing on night is dimmer than white at 55%.

## Typography

**Display Font:** Instrument Serif (with Times New Roman, Georgia)
**Body Font:** Inter (with system-ui)

**Character:** A condensed, editorial serif used once per page against a tight, light-weight Inter. The serif gives each page one cinematic line; Inter does all the technical work.

### Hierarchy
- **Display** (400, clamp(2.75rem, 6vw, 5rem), 1.03): each page's h1, balanced. The hero's version scales up to 7.3rem, and down with the screen's height so the hero always fits the first screen, and reveals line by line from behind a mask.
- **Headline** (600, 1.875rem to 2.75rem, 1.06, -0.035em): every section h2. Left-aligned, balanced, often broken across two lines.
- **Title** (600, 1.25rem to 1.5rem, 1.15, -0.03em): card and discipline titles, privacy section headings.
- **Title Small** (600, 1rem, 1.375, -0.015em): compact card titles and numbered step titles.
- **Lead** (300, 1.125rem, 1.625, max 56ch): the paragraph under a heading.
- **Body** (300, 1rem or 0.875rem, 1.625): everything else. The privacy policy caps lines at 70ch.
- **Label** (500, 11px, 0.2em, uppercase): footer column headings only.

### Named Rules
**The One Serif Rule.** Instrument Serif appears only in each page's h1 and the intro wordmark. Section headings, numbers and UI never use it.

**The No Eyebrow Rule.** Headings stand on their own: no eyebrow, kicker or small label above any heading, on any page. The 11px label style exists only for footer column headings, and it is never a pill, a badge or a chip.

**The No Status Tag Rule.** No status tags anywhere on the site, ever: no pill, chip or badge holding a dot, a state or a short claim ("$500 setup fee covered", "Live", "New", "Performance First"), whether in a section, a card or inside a mockup. A fact belongs in the sentence or the heading it supports.

## Layout

Content sits in a single container (max 1600px, 24px gutters, 32px from 1024px). Bands and paper sections are both inset 16px from the viewport edge, so every left edge on the page lines up at 40px on a phone and 48px on desktop.

Paper sections take 96px of vertical padding (128px to 144px on desktop). Bands take 80px (112px on desktop). Two-column layouts (copy beside a mockup, contact details beside the form, privacy headings beside their text) stack to one column below 1024px. Grids of small items run one column on a phone, two at 640px, three at 1024px.

### Named Rules
**The Alternating Ground Rule.** Paper and night alternate down the page: hero (night), About (paper), Services (night), Portfolio header (paper) and showcase (night), the call to action (paper), Contact (night), footer (paper). Two night bands never touch.

**The Left Edge Rule.** Every heading, lead and action is left-aligned on the shared edge. Nothing is centred.

**The One Screen Hero Rule.** Every hero fits inside the first screen on every device, from a small phone (upright or sideways) to a large desktop, so the whole hero is visible without scrolling. Spacing and the headline scale with the screen's height as well as its width; a picture shows only where it fits beside the text; and on the smallest screens supporting lines step out of view (kept for screen readers) rather than push the hero past the fold.

**The No Marquee Rule.** Nothing moves sideways on its own: no horizontal marquees, tickers, logo belts or auto-scrolling rows, at any width. A set of items sits still in a list, a grid or the copy.

## Elevation & Depth

The system is flat. There are no box shadows anywhere on the site. Depth comes from the change of ground (paper to night), hairline borders, a faint white lift on night cards (3%), film grain over the night grounds, the moving aurora behind them, and one piece of real 3D: the portfolio devices, which rotate up from 20 degrees and scale into place as they scroll in.

The floating nav is the only translucent surface: a 64px pill with an extra-large backdrop blur, tinted paper at 85% or night at 70% depending on the ground beneath it.

### Named Rules
**The Flat Surface Rule.** Cards, panels, mockups and controls are flat at rest and flat on hover. A hover may nudge (translate) or firm up a line; it never adds a shadow.

## Shapes

Generous, concentric rounding. Bands and the hero are 40px. Portfolio device frames are 24px to 32px. Cards and mockup windows are 24px. Inputs, icon tiles and small inner panels are 12px. Every action, the nav bar and the nav links are full pills. When one rounded shape sits inside another, the inner radius is smaller, so curves stay parallel.

Borders are always 1px hairlines: zinc-200 on paper, white at 10% on night, zinc-300 or white at 20% on inputs.

### Named Rules
**The Concentric Corner Rule.** Radii step down as you go in: band 40px, card 24px, control 12px. A child never has a larger radius than its parent.

## Components

### Buttons
Refined and restrained: one pill per moment, with everything else as a link.
- **Shape:** full pill, 48px tall, 28px side padding, 14px medium text, an arrow that slides 2px right on hover.
- **Primary on paper:** Ink with white text; Ink Raised on hover.
- **Primary on night:** Bone with Night text; white on hover. The hero's "Book a consult" is magnetic, drifting up to 6px toward the cursor on fine pointers.
- **Press:** scales to 0.97 over 150ms.
- **Focus:** a 2px emerald outline at 4px offset.
- **Secondary:** never a second pill. It is a Text Link.

### Text Links
- **Style:** medium weight, 1px underline at 5px offset, the underline at 30% (paper) or 40% (night) that firms to full on hover. 44px tall when standing alone; inline inside prose.
- **Arrow:** optional, slides 4px right on hover.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** white on paper; white at 3% on night.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px Hairline on paper, white at 10% on night.
- **Internal Padding:** 24px, 32px on desktop, 40px for the large discipline cards.

### Night Band
The signature container. A night ground inset 16px from the viewport with 40px corners, the drifting aurora glow (weighted right and low so the heading corner stays clear), and film grain at 4% on phones and 15% on desktop. It sets `colorScheme: dark` and marks itself as night so the nav switches tone over it. It has no padding of its own: each use sets 80px/112px.

### Inputs / Fields
- **Style:** 48px tall, 12px radius, 16px side padding, 1px border, 16px text, a visible label above in 14px medium.
- **On paper:** white with a Field Stroke border, Pewter placeholders.
- **On night:** white at 4% with a white 20% border, white 55% placeholders, labels at white 85%.
- **Focus:** a 2px emerald outline at 2px offset (Emerald Focus on paper, Emerald Glow on night).
- **Disabled:** 60% opacity, not-allowed cursor.

### Icon Tiles
- A 40px square at 12px radius with a hairline border holding a 20px stroked icon. White with zinc-700 icons on paper; white at 3% with white 60% icons on night. They sit beside the item they label, never alone.

### Labels
- The Label style in Emerald Deep, used only as footer column headings. There is no eyebrow component above headings, and no tag, badge or chip component at all.

### Navigation
- **Style:** a floating 64px pill, max 1600px, fixed 32px in from the top and sides (16px inside the hero band). Links are 14px pills (44px tall) at zinc-600 on paper or white 80% on night, with the current section filled at 5% or 10%.
- **Tone:** it reads which ground is beneath it and crossfades between its paper and night tints (opacity only).
- **Behaviour:** scroll-spy highlights the current section; off the home page the links return to the right home section.
- **Mobile:** a 44px menu button opens a full sheet with 30px links, focus held inside and Escape to close.

### Mockups
- Browser windows and pipeline dashboards drawn in the system's own materials: a night panel, zinc window dots, white-at-3% inner panels and emerald bars for progress. Skeleton lines stand in for text, with no captions, status words or tags. They are illustrations, not screenshots.

### Motion
- **Reveals:** elements rise 16 to 24px and fade in over 0.8s (power3.out), staggered 0.1s to 0.12s, once per visit.
- **Intro:** a full-screen aurora with the serif wordmark that shrinks and rounds its corners into the hero's exact shape, then hands off to the hero's own shader.
- **Hero:** the headline rises line by line from behind a mask (0.85s, expo.out).
- **Easing:** ease-out cubic-bezier(0.23, 1, 0.32, 1) for state changes; smooth cubic-bezier(0.16, 1, 0.3, 1) for larger moves.
- **Reduced motion:** reveals are skipped, so nothing is ever left hidden, and the aurora holds still.

## Do's and Don'ts

### Do:
- **Do** alternate paper and night down every page; a new section takes the opposite ground of the one above it.
- **Do** put the aurora only inside night grounds: the hero shader, or a Night Band's glow.
- **Do** use one primary pill per moment and make every other action a Text Link.
- **Do** left-align every heading, lead and action on the shared 40px/48px edge.
- **Do** keep cards flat: white or white at 3%, a 1px hairline, 24px corners.
- **Do** keep touch targets at 44px or more and show the 2px emerald focus ring on every interactive element.
- **Do** animate only transform, opacity and clip-path, and let every reveal finish and stop.

### Don't:
- **Don't** add box shadows, gradient fills or glass blur to cards, panels or mockups.
- **Don't** use any hue but emerald: no red, yellow or green traffic-light dots, no status colours.
- **Don't** put an eyebrow, kicker or small label above a heading.
- **Don't** add status callouts, badges or chips: no dot-plus-label-plus-claim boxes like "Performance First", and no "Live", "Running" or "Complete" tags. If a point matters, it goes in the copy.
- **Don't** number steps or sections (01, 02); the list order carries the sequence.
- **Don't** run horizontal marquees, tickers, logo belts or any row that scrolls sideways on its own.
- **Don't** let a hero run past the first screen on any device; it fits the viewport, phone to desktop.
- **Don't** use Instrument Serif for anything but the page h1 and the intro wordmark.
- **Don't** centre section headings or copy.
- **Don't** stack two night bands with no paper between them.
- **Don't** show stat counters or percentages unless the numbers are real.
- **Don't** animate width, height, top or left, or use `transition: all`.
