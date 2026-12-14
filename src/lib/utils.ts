import type { MouseEvent } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * The site's focus ring: a 2px emerald outline, offset 4px, on keyboard focus only.
 * Emerald 600 keeps 3:1 against both grounds (paper and night). The colour is set
 * unconditionally and only the width is gated on focus-visible, so a colour transition
 * on the element never fades the ring in from another colour.
 */
export const focusRing = 'outline-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-4';

/**
 * The focus ring per ground. Night takes Emerald 300, the ring its fields already use, so a
 * control on night rings as brightly as the field beside it (Emerald 600 is only 3:1 there).
 */
export const focusRings: Record<'paper' | 'night', string> = {
  paper: focusRing,
  night: 'outline-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4',
};

/** "#contact" for a home-page section link ("#contact" or "/#contact"), null for any other link. */
export function sectionHash(href: string): string | null {
  const match = /^\/?(#[A-Za-z][\w-]*)$/.exec(href);
  return match ? match[1] : null;
}

/** True for links to a home-page section ("#contact", "/#portfolio"), false for links to other pages. */
export function isSectionLink(href: string) {
  return sectionHash(href) !== null;
}

/**
 * The href for a home-page section from wherever the link renders: "#about" on the home
 * page (scrolls in place), "/#about" anywhere else (goes to the home page, then the section).
 */
export function sectionHref(hash: string, pathname: string) {
  return pathname === '/' ? hash : `/${hash}`;
}

/** True when the visitor asks for reduced motion. Read at call time, never during render. */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Scrolls to a section ("#contact" or "/#contact") on this page and moves keyboard focus
 * there, as an anchor jump would. Smooth unless the visitor prefers reduced motion.
 * Returns false when the section isn't on this page.
 */
export function scrollToSection(href: string, behavior: ScrollBehavior = 'smooth') {
  const hash = sectionHash(href);
  const el = hash ? document.getElementById(hash.slice(1)) : null;
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : behavior, block: 'start' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  return true;
}

/** A plain left click: no modifier key that asks for a new tab or window. */
export function isPlainClick(e: MouseEvent) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/**
 * Click handler for a link to a home-page section ("#contact" or "/#contact"). On the home
 * page it scrolls there smoothly and cancels the navigation; anywhere else, or on a modified
 * click, it does nothing and the link navigates as normal. Returns true when it scrolled.
 */
export function scrollInPlace(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (e.defaultPrevented || !isPlainClick(e) || window.location.pathname !== '/') return false;
  if (!isSectionLink(href) || !scrollToSection(href)) return false;
  e.preventDefault();
  return true;
}
