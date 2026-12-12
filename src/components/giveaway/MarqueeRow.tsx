import { useEffect, useRef, useState } from 'react';
import { cn, focusRing, prefersReducedMotion } from '../../lib/utils';

// The taste kit's marquee-row moment, in React: one row of words moving slowly left in a loop,
// fading at both edges. It runs only while on screen, stops under the pointer, and carries a
// pause button (it moves for longer than 5 seconds). On a phone and under reduced motion the
// words stand in a wrapped row and nothing runs. Styles: .marquee in index.css.

function canRun() {
  return !prefersReducedMotion() && !window.matchMedia('(max-width: 639px)').matches;
}

function Words({ items, hidden = false }: { items: readonly string[]; hidden?: boolean }) {
  return (
    <ul className="marquee-track" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-[var(--mq-gap)]">
          <span>{item}</span>
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-400" />
        </li>
      ))}
    </ul>
  );
}

export function MarqueeRow({ items, speed = 36, label, className }: {
  items: readonly string[];
  /** Pixels a second. */
  speed?: number;
  /** What the row is, for screen readers. */
  label: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [live] = useState(canRun);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = root.current;
    const words = track.current?.querySelector('.marquee-track');
    if (!live || !el || !words) return;
    const fit = () => {
      const width = words.scrollWidth;
      el.style.setProperty('--mq-w', `${width}px`);
      el.style.setProperty('--mq-dur', `${(width / speed).toFixed(2)}s`);
    };
    fit();
    document.fonts?.ready.then(fit);
    const resize = new ResizeObserver(fit);
    resize.observe(words);
    const seen = new IntersectionObserver((entries) => setOnScreen(entries[entries.length - 1].isIntersecting));
    seen.observe(el);
    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, [live, speed]);

  return (
    <div
      ref={root}
      role="region"
      aria-label={label}
      data-running={live && onScreen && !paused ? 'true' : undefined}
      className={cn('marquee', className)}
    >
      {live ? (
        <>
          <div ref={track} className="marquee-rail">
            <Words items={items} />
            <Words items={items} hidden />
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play the moving row' : 'Pause the moving row'}
            className={cn(
              'absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-full',
              'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-ink',
              focusRing
            )}
          >
            <svg viewBox="0 0 14 14" className="size-3.5 fill-current" aria-hidden="true" focusable="false">
              {paused ? <path d="M4 2l8 5-8 5z" /> : <path d="M3 2h3v10H3zM8 2h3v10H8z" />}
            </svg>
          </button>
        </>
      ) : (
        <Words items={items} />
      )}
    </div>
  );
}
