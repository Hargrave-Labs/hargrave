import { useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react';
import gsap from 'gsap';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useGSAP(
  callback: (ctx: gsap.Context) => void | (() => void),
  deps: DependencyList = [],
  scope?: RefObject<HTMLElement | null>
) {
  const ctxRef = useRef<gsap.Context | null>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      // Skip animations but ensure elements are visible
      if (scope?.current) {
        const hidden = scope.current.querySelectorAll('[style*="opacity: 0"]');
        hidden.forEach((el) => ((el as HTMLElement).style.opacity = '1'));
      }
      return;
    }

    const root = scope?.current ?? undefined;
    // A cleanup the callback returns runs when the context reverts.
    const ctx = gsap.context((self) => callback(self), root);
    ctxRef.current = ctx;

    // A reveal waits for scroll, but keyboard focus doesn't: when focus lands inside something
    // still fading in (a link, a field, a button), finish that reveal at once so focus is never
    // on an element the visitor can't see yet.
    const finishReveal = (e: FocusEvent) => {
      for (let el = e.target as Element | null; el && el !== root?.parentElement; el = el.parentElement) {
        for (const tween of gsap.getTweensOf(el)) {
          if (tween.progress() < 1) tween.progress(1);
        }
      }
    };
    root?.addEventListener('focusin', finishReveal);

    return () => {
      root?.removeEventListener('focusin', finishReveal);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ctxRef;
}
