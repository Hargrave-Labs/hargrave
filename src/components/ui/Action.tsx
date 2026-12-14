import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react';
import { cn, focusRings, scrollInPlace } from '../../lib/utils';
import type { Tone } from './system';

interface ActionOwnProps {
  /** 'paper' (default): ink pill, white text. 'night': bone pill, ink text, for a NightBand or the hero. */
  tone?: Tone;
  /** The trailing arrow. Default true; turn it off for a state like "Sending...". */
  arrow?: boolean;
  className?: string;
  /** The label. It differs per place ("Get in touch", "Send message", "Enter the giveaway"...). */
  children: ReactNode;
}

/** With href: an <a>. "#id" or "/#id" scrolls smoothly in place on the home page. */
export type ActionLinkProps = ActionOwnProps &
  Omit<ComponentPropsWithRef<'a'>, keyof ActionOwnProps | 'href'> & { href: string };

/** Without href: a <button>, type="button" unless you pass type="submit". */
export type ActionButtonProps = ActionOwnProps &
  Omit<ComponentPropsWithRef<'button'>, keyof ActionOwnProps> & { href?: undefined };

export type ActionProps = ActionLinkProps | ActionButtonProps;

const tones: Record<Tone, string> = {
  paper: 'bg-ink text-white hover:bg-zinc-800',
  night: 'bg-bone text-night hover:bg-white',
};

function actionClass(tone: Tone, className?: string) {
  return cn(
    'group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full px-7 text-sm font-medium whitespace-nowrap',
    // Press feedback through `scale`, which composes with a GSAP `transform` (the hero's
    // magnetic pull) rather than replacing it. GSAP writes `scale: none` inline whenever it
    // moves an element, so the press is `!important` to win over that; `transform-none`
    // cancels the global button:active scale so the press doesn't apply twice.
    'transition-[scale,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97]! active:transform-none',
    'disabled:pointer-events-none disabled:opacity-60',
    focusRings[tone],
    tones[tone],
    className
  );
}

function Arrow() {
  return (
    <svg
      className="h-4 w-4 shrink-0 transition-[translate] duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
      focusable="false"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

function isLink(props: ActionProps): props is ActionLinkProps {
  return typeof props.href === 'string';
}

/**
 * The primary action: a pill at least 48px tall with a trailing arrow and the emerald focus
 * ring. Renders <a> with href, otherwise <button> (so a form's submit can use it). Forward
 * `ref` for effects that need the element, such as the hero's magnetic pull.
 */
// Overloads, so an inline onClick gets its event type from whichever form you use.
export function Action(props: ActionLinkProps): ReactElement;
export function Action(props: ActionButtonProps): ReactElement;
export function Action(props: ActionProps): ReactElement {
  if (isLink(props)) {
    const { tone = 'paper', arrow = true, className, children, href, onClick, ...rest } = props;
    return (
      <a
        href={href}
        onClick={(e) => {
          onClick?.(e);
          scrollInPlace(e, href);
        }}
        className={actionClass(tone, className)}
        {...rest}
      >
        {children}
        {arrow && <Arrow />}
      </a>
    );
  }

  const { tone = 'paper', arrow = true, className, children, type = 'button', ...rest } = props;
  return (
    <button type={type} className={actionClass(tone, className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
}
