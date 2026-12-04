import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False during the build-time prerender and while React hydrates its HTML; true from
 * then on, and from the start on pages rendered entirely in the browser.
 *
 * Gate anything only the browser knows (the time, sessionStorage, media queries) on it,
 * so hydration sees the same markup the prerender wrote. main.tsx keeps a prerendered
 * page hidden until this flips, so the switch happens before the first paint.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
