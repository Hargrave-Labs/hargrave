// The design system's class strings, shared by the components in this folder and usable on
// their own when a component doesn't fit (a mockup's inner surface, a <dl>, a list item).
// Kept in a .ts file so the component files export components only (react-refresh).

/** The ground a piece sits on: 'paper' (#fafbfa, the page) or 'night' (#0a0b0a, a NightBand or the hero). */
export type Tone = 'paper' | 'night';

/* ─── Type ─────────────────────────────────────────────────────────── */

/** Each page's h1: display type via .display-heading (index.css), Mona Sans semi-expanded at 560, fluid size. */
export const pageHeadingClass = 'display-heading text-[clamp(2.5rem,1.6rem+3.6vw,4.5rem)]';

/** Every section h2: .section-heading (semi-expanded, 600, tracking -0.022em, leading 1.08), balanced, left-aligned. */
export const sectionHeadingClass = 'section-heading text-3xl sm:text-4xl lg:text-[2.75rem]';

/** h3: normal width at 600, one step down from the section h2. 'sm' is the compact card or list-item title. */
export const subheadingClasses = {
  md: 'text-xl sm:text-2xl font-semibold tracking-[-0.012em] leading-[1.2] text-balance',
  sm: 'text-base font-semibold tracking-[-0.005em] leading-snug',
} as const;

/** Heading ink: ink on paper, bone on night. */
export const headingTones: Record<Tone, string> = { paper: 'text-ink', night: 'text-bone' };

/** The one label: a group title in the footer's columns. 14px semibold in sentence case, in the heading ink. Never a pill. */
export const labelClass = 'text-sm font-semibold leading-snug';
export const labelTones: Record<Tone, string> = headingTones;

/** The lead paragraph under a heading: 18px at 400, about 56 characters a line. */
export const leadClass = 'text-lg leading-[1.55] text-pretty max-w-[56ch]';

/** Body copy, at the two sizes of the scale. */
export const bodyClasses = {
  base: 'text-base leading-relaxed',
  sm: 'text-sm leading-relaxed',
} as const;

/** Secondary text (leads, body): zinc-600 on paper, white/65 on night. */
export const textTones: Record<Tone, string> = { paper: 'text-zinc-600', night: 'text-white/65' };

/** Quiet meta text (captions, small labels): the floor on each ground, zinc-500 and white/55. */
export const mutedTones: Record<Tone, string> = { paper: 'text-zinc-500', night: 'text-white/55' };

/* ─── Surfaces ─────────────────────────────────────────────────────── */

/** The one card per ground: no gradients, no shadows. */
export const panelTones: Record<Tone, string> = {
  paper: 'rounded-3xl border border-zinc-200 bg-white',
  night: 'rounded-3xl border border-white/10 bg-white/[0.03]',
};

/** Hairline rules and dividers on each ground. */
export const ruleTones: Record<Tone, string> = { paper: 'border-zinc-200', night: 'border-white/10' };

/** The one icon tile: 40px, rounded-xl, hairline border; the 20px icon takes currentColor. */
export const iconTileClass = 'inline-flex size-10 shrink-0 items-center justify-center rounded-xl border';
export const iconTileTones: Record<Tone, string> = {
  paper: 'border-zinc-200 bg-white text-zinc-700',
  night: 'border-white/10 bg-white/[0.03] text-white/60',
};

/** Mockup "window" dots (were red, yellow and green traffic lights): zinc on each ground. */
export const mockDotTones: Record<Tone, string> = { paper: 'bg-zinc-300', night: 'bg-white/20' };

/* ─── Controls ─────────────────────────────────────────────────────── */

/** The one input: 48px, rounded-xl, a 1px border, the emerald ring on focus. */
export const fieldControlClass =
  'block min-h-12 w-full rounded-xl border px-4 text-base focus:outline-2 focus:outline-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-60';
/** White with a zinc-300 border on paper; a faint lift with a white/20 border on night. */
export const fieldControlTones: Record<Tone, string> = {
  paper: 'border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-500 outline-emerald-600',
  night: 'border-white/20 bg-white/[0.04] text-white placeholder:text-white/55 outline-emerald-300',
};

/** A field's visible label. */
export const fieldLabelClass = 'mb-2 block text-sm font-medium';
export const fieldLabelTones: Record<Tone, string> = { paper: 'text-zinc-900', night: 'text-white/85' };

/** A field with an error: the border firms to ink on paper, near-white on night (no red; one hue). */
export const fieldInvalidTones: Record<Tone, string> = { paper: 'border-zinc-900', night: 'border-white/80' };

/** The checkbox: a 20px box at 6px radius, the field's border, the emerald ring on keyboard focus. */
export const checkboxControlClass =
  'peer size-5 shrink-0 cursor-pointer appearance-none rounded-md border ' +
  'transition-[background-color,border-color] duration-150 ease-[var(--ease-out)] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
/** Unticked like a field; ticked it fills with the ground's pill colour (ink on paper, bone on night). */
export const checkboxControlTones: Record<Tone, string> = {
  paper: 'border-zinc-300 bg-white outline-emerald-600 checked:border-ink checked:bg-ink',
  night: 'border-white/20 bg-white/[0.04] outline-emerald-300 checked:border-bone checked:bg-bone',
};
/** The tick drawn over a checked box. */
export const checkboxMarkTones: Record<Tone, string> = { paper: 'text-white', night: 'text-night' };
