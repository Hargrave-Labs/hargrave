import { useHydrated } from '../hooks/useHydrated';

// The visitor's year, for copyright lines. Prerendered HTML leaves it out: the build's
// year would stop matching the visitor's on 1 January and break hydration.
export function CurrentYear() {
  return useHydrated() ? new Date().getFullYear() : null;
}
