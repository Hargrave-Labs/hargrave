import { useEffect, useState, type RefObject } from 'react';
import { Action } from '../ui/Action';
import { cn } from '../../lib/utils';

/**
 * The phone's way back to the form: a slim bar at the foot of the screen with "Enter free",
 * shown once the hero's button has scrolled away and hidden again while the form is on screen,
 * so it never covers the form's own button. It sits under the nav's menu, clears the screen's
 * bottom safe area, and is inert (out of the tab order and hidden from screen readers) while
 * it's tucked away. Phones only: from 640px the nav's pill is always in reach.
 */
export function StickyEnterBar({
  heroAction,
  formBand,
  onEnter,
}: {
  /** The hero's "Enter free": the bar waits until it has scrolled out of view. */
  heroAction: RefObject<HTMLElement | null>;
  /** The band that holds the form: the bar hides while any of it is on screen. */
  formBand: RefObject<HTMLElement | null>;
  onEnter: () => void;
}) {
  const [heroInView, setHeroInView] = useState(true);
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    const hero = heroAction.current;
    const band = formBand.current;
    if (!hero || !band || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setHeroInView(entry.isIntersecting);
        if (entry.target === band) setFormInView(entry.isIntersecting);
      }
    });
    observer.observe(hero);
    observer.observe(band);
    return () => observer.disconnect();
  }, [heroAction, formBand]);

  const shown = !heroInView && !formInView;

  return (
    <div
      inert={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 sm:hidden',
        'transition-[translate,opacity] duration-300 ease-[var(--ease-out)] motion-reduce:transition-[opacity]',
        shown ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 motion-reduce:translate-y-0'
      )}
      style={{ colorScheme: 'dark' }}
    >
      <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-night/95 px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <p className="min-w-0 text-sm text-white/70">Win a website worth $797</p>
        <Action tone="night" onClick={onEnter} className="min-h-11 px-6">
          Enter free
        </Action>
      </div>
    </div>
  );
}
