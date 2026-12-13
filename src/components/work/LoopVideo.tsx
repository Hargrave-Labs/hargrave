import { useEffect, useRef, useState, type MouseEventHandler } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import type { WorkVideo } from '../../lib/work';
import { cn, focusRing } from '../../lib/utils';

const PHONE = '(max-width: 767px)';
const REDUCE = '(prefers-reduced-motion: reduce)';

export interface LoopVideoProps {
  video: WorkVideo;
  /** What the clip shows, for the play and pause control: "the Mirari site loading". */
  label: string;
  /**
   * Which cut to play. 'auto' (default): the portrait cut on phones when there is one, the
   * landscape cut elsewhere. 'portrait' or 'landscape' fixes it (a phone or desktop frame).
   */
  orientation?: 'auto' | 'landscape' | 'portrait';
  /** Load straight away (the case study's hero). Otherwise the clip loads as it nears the screen. */
  eager?: boolean;
  /** Makes the picture a link (the portfolio card). The control stays outside it. */
  link?: { href: string; onClick?: MouseEventHandler<HTMLAnchorElement> };
  /** Classes for the wrapper; it fills its parent by default. */
  className?: string;
  /** Classes for the control, to place it. Default: bottom right, 12px in. */
  controlClassName?: string;
}

/**
 * A muted clip that loops while it's on screen and rests on its poster when it isn't. Under
 * reduced motion it stays on the poster until the visitor presses play. The control pauses
 * and resumes it, and the visitor's choice holds while it scrolls in and out of view.
 */
export function LoopVideo({
  video,
  label,
  orientation = 'auto',
  eager = false,
  link,
  className,
  controlClassName,
}: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const phone = useMediaQuery(PHONE);
  const reduce = useMediaQuery(REDUCE);
  // null until the visitor presses the control; then their choice wins over the default.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [inView, setInView] = useState(eager);
  const [playing, setPlaying] = useState(false);

  const portrait = orientation === 'portrait' || (orientation === 'auto' && phone);
  const src = portrait && video.portraitSrc ? video.portraitSrc : video.src;
  const poster = portrait && video.portraitPoster ? video.portraitPoster : video.poster;
  const wantsPlay = userPaused === null ? !reduce : !userPaused;

  // Play only while a fifth of it is on screen, so a page of clips doesn't play them all at once.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Set as a property too: React doesn't always write the muted attribute, and iOS only
    // plays a clip inline on its own when it is muted.
    el.muted = true;
    if (wantsPlay && inView) el.play().catch(() => setPlaying(false));
    else el.pause();
  }, [wantsPlay, inView, src]);

  const picture = (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload={eager ? 'auto' : 'none'}
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );

  return (
    <div className={cn('relative h-full w-full overflow-hidden', className)}>
      {link ? (
        // The card's picture is a second way to the same page as its text link, for the mouse:
        // kept out of the tab order and hidden from screen readers so it isn't announced twice.
        <a href={link.href} onClick={link.onClick} tabIndex={-1} aria-hidden="true" className="absolute inset-0 block active:transform-none">
          {picture}
        </a>
      ) : (
        picture
      )}
      <button
        type="button"
        onClick={() => setUserPaused(playing)}
        aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}
        className={cn(
          'absolute right-3 bottom-3 z-10 inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-night/80 text-white',
          'transition-[background-color,scale] duration-150 ease-[var(--ease-out)] hover:bg-night active:scale-[0.94] active:transform-none',
          focusRing,
          controlClassName
        )}
      >
        {playing ? (
          <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true" focusable="false">
            <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
            <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" className="size-4 translate-x-px" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M4.5 2.9v10.2a.9.9 0 0 0 1.37.77l8.1-5.1a.9.9 0 0 0 0-1.54l-8.1-5.1A.9.9 0 0 0 4.5 2.9Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
