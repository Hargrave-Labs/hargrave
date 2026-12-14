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
    fontFamily: "Archivo, Archivo Display Fallback, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3.6vw, 4.5rem)"
    fontWeight: 560
    fontStretch: "112.5%"
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  display-hero:
    fontFamily: "Archivo, Archivo Display Fallback, system-ui, sans-serif"
    fontSize: "clamp(2.8rem, (100vw - 6rem) / 18.65, 5.25rem)"
    fontWeight: 560
    fontStretch: "112.5%"
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  statement:
    fontFamily: "Archivo, Archivo Display Fallback, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 0.9rem + 6.2vw, 7.5rem)"
    fontWeight: 560
    fontStretch: "112.5%"
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, Archivo Display Fallback, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 600
    fontStretch: "112.5%"
    lineHeight: 1.08
    letterSpacing: "-0.022em"
  title:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  title-sm:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.005em"
  lead:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.375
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
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  nav-bar:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "64px"
---

# Design System: Hargrave Labs

<!-- impeccable:design-map -->
Name: Hargrave Labs
Colors: primary: aurora-emerald #34d399; neutral: paper #fafbfa; primary: emerald-glow #6ee7b7; primary: emerald-deep #047857; primary: emerald-focus #059669; neutral: night #0a0b0a (+10 more in the sidecar)
Fonts: Archivo (display, display-hero, statement, headline, title, title-sm, lead, body, body-sm, label)
Type sizes: display clamp(2.5rem, 1.6rem + 3.6vw, 4.5rem), display-hero clamp(2.8rem, (100vw - 6rem) / 18.65, 5.25rem), statement clamp(2.5rem, 0.9rem + 6.2vw, 7.5rem), headline 2.75rem, title 1.5rem (+5 more in the frontmatter)
Spacing: page-inset 16px, gutter 24px, gutter-lg 32px, card 24px, card-lg 32px, band-y 80px, band-y-lg 112px, section-y 96px, section-y-lg 128px
Radius: band 2.5rem, frame 2rem, card 1.5rem, control 0.75rem, pill 9999px
North Star: "The Aurora Studio"
Rules:
- The One Accent Rule. Emerald is the only hue on the site.
- The Aurora Window Rule. The aurora only ever appears inside a night ground.
- The Contrast Floor Rule. Nothing on paper is lighter than Pewter (#71717a); nothing on night is dimmer than white at 55%.
- The One Family Rule. Archivo sets everything.
- The Reading Weight Rule. Running text is 400, never 300: light weights wash out on low-density screens and on the night grounds.
- The Tracking Rule. Body text is never tracked.
- (+9 more)
Don't:
- Don't add box shadows, gradient fills or glass blur to cards, panels or mockups.
- Don't use any hue but emerald: no red, yellow or green traffic-light dots, no status colours.
- Don't put an eyebrow, kicker or small label above a heading.
- Don't add status callouts, badges or chips: no dot-plus-label-plus-claim boxes like "Performance First", and no "Live", "Running" or "Complete" tags.
- Don't number steps or sections (01, 02); the list order carries the sequence.
- Don't run horizontal marquees, tickers, logo belts or any row that scrolls sideways on its own.
- Don't let a hero run past the first screen on any device; it fits the viewport, phone to desktop.
- Don't add a second typeface, a webfont from a third-party service, or a light (300) weight for running text.
- Don't centre section headings or copy.
- Don't stack two night bands with no paper between them.
- Don't show stat counters or percentages unless the numbers are real.
- Don't animate width, height, top or left, or use `transition: all`.
Components (18): Buttons, Text Links, Night Band, Icon Tiles, Labels, Navigation, Mockups, Build-along, Diagram, Motion, Primary Action (paper), Primary Action (night), Text Link, Field (paper), Field (night), Card (paper), Icon Tile, Navigation Bar
Full: .impeccable/design-full.md (read a section when you need its detail)
