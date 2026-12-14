import type { ComponentPropsWithRef } from 'react';
import { cn, focusRings, scrollInPlace } from '../../lib/utils';
import type { Tone } from './system';

export interface TextLinkProps extends ComponentPropsWithRef<'a'> {
  href: string;
  /** 'paper' (default): ink text. 'night': white text, for a NightBand or the hero. */
  tone?: Tone;
  /** A trailing "→" that nudges right on hover. Default false. */
  arrow?: boolean;
  /**
   * True inside running text (a sentence, a policy paragraph): stays inline, no minimum
   * height. False (default) for a standalone secondary action: a 44px-tall target.
   */
  inline?: boolean;
}

const tones: Record<Tone, string> = {
  paper: 'text-zinc-900 decoration-zinc-900/30 hover:decoration-zinc-900',
  night: 'text-white decoration-white/40 hover:decoration-white',
};

/**
 * The secondary action: underlined text, never a second pill. The underline firms up on
 * hover. "#id" or "/#id" scrolls smoothly in place on the home page.
 */
export function TextLink({
  href,
  tone = 'paper',
  arrow = false,
  inline = false,
  className,
  onClick,
  children,
  ...rest
}: TextLinkProps) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        scrollInPlace(e, href);
      }}
      className={cn(
        'group rounded-sm font-medium underline decoration-1 underline-offset-[5px]',
        'transition-[text-decoration-color] duration-200 ease-[var(--ease-out)]',
        !inline && 'inline-flex min-h-11 items-center gap-2 text-sm',
        focusRings[tone],
        tones[tone],
        className
      )}
      {...rest}
    >
      {children}
      {arrow && (
        <span
          aria-hidden="true"
          className="inline-block no-underline transition-[translate] duration-200 ease-[var(--ease-out)] group-hover:translate-x-1"
        >
          →
        </span>
      )}
    </a>
  );
}
