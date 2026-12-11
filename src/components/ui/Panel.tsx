import type { ComponentPropsWithRef } from 'react';
import { cn } from '../../lib/utils';
import { panelTones, type Tone } from './system';

export interface PanelProps extends ComponentPropsWithRef<'div'> {
  /** 'paper' (default): white with a zinc-200 hairline. 'night': white/3% with a white/10 hairline. */
  tone?: Tone;
  /** The element to render. Default 'div'. */
  as?: 'div' | 'article' | 'section' | 'aside' | 'li' | 'figure';
  /** Default padding (p-6 lg:p-8). Turn off for a mockup that sets its own. Default true. */
  padded?: boolean;
}

/** The one card per ground: rounded-3xl, a hairline border, a flat fill. No gradients, no shadows. */
export function Panel({ tone = 'paper', as = 'div', padded = true, className, ...rest }: PanelProps) {
  // Every allowed tag takes div's props; typing it as one keeps the ref an HTMLElement.
  const Tag = as as 'div';
  return <Tag className={cn(panelTones[tone], padded && 'p-6 lg:p-8', className)} {...rest} />;
}
