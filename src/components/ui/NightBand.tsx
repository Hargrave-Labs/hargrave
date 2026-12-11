import type { ComponentPropsWithRef } from 'react';
import { cn } from '../../lib/utils';
import { AuroraGlow } from './AuroraGlow';
import { GrainOverlay } from './GrainOverlay';

export interface NightBandProps extends ComponentPropsWithRef<'section'> {
  /** The element to render. Default 'section'. */
  as?: 'section' | 'div' | 'aside' | 'article';
  /** Strength of the CSS aurora behind the content, 0 to 1 (see AuroraGlow); 0 turns it off. Default 1. */
  glow?: number;
  /** Lay the glow out like the hero (right and low, heading corner clear). False centres it. Default true. */
  glowGated?: boolean;
  /** Film grain over the glow. Default true. */
  grain?: boolean;
  /** Classes for the content wrapper that sits above the glow and grain. */
  innerClassName?: string;
}

/**
 * The night ground: a #0a0b0a band inset 16px from the viewport (mx-4) with 40px corners,
 * the CSS aurora and grain behind its content. The only dark treatment besides the hero.
 * No vertical padding of its own: set it with className (bands use py-20 lg:py-28, or
 * py-24 lg:py-32 for the closing band). Put a <Container> inside for the gutters.
 * Text defaults to white; use tone="night" on the shared type, link and action components.
 * Marks itself data-ground="night", which the nav reads to switch to its night tone.
 */
export function NightBand({
  as = 'section',
  glow = 1,
  glowGated = true,
  grain = true,
  className,
  innerClassName,
  style,
  children,
  ...rest
}: NightBandProps) {
  // section, div, aside and article take the same props; typing the tag as one keeps the ref an HTMLElement.
  const Tag = as as 'section';
  return (
    <Tag
      data-ground="night"
      className={cn('relative isolate mx-4 overflow-hidden rounded-[2.5rem] bg-night text-white', className)}
      style={{ colorScheme: 'dark', ...style }}
      {...rest}
    >
      {glow > 0 && <AuroraGlow intensity={glow} gated={glowGated} className="z-0" />}
      {grain && <GrainOverlay />}
      <div className={cn('relative z-10', innerClassName)}>{children}</div>
    </Tag>
  );
}
