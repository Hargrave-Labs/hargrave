import { useLayoutEffect, type ReactNode } from 'react';
import { useHydrated } from '../hooks/useHydrated';

interface ShowWhenHydratedProps {
  /** The #root element, which index.html hides while it carries data-prerendered. */
  container: HTMLElement;
  children: ReactNode;
}

// Shows a prerendered page once React has hydrated it and every browser-only value
// (useHydrated) is in place, just before the first paint. Until then index.html keeps
// it hidden, so the intro and scroll animations start from a blank page, as before.
export function ShowWhenHydrated({ container, children }: ShowWhenHydratedProps) {
  const hydrated = useHydrated();
  useLayoutEffect(() => {
    if (hydrated) container.removeAttribute('data-prerendered');
  }, [container, hydrated]);
  return children;
}
