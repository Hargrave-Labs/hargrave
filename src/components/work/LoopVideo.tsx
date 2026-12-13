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
  /**
   * Play once and stop on the last frame, the site's settled hero, instead of looping. The
   * control then replays it. For the intro clips; the walkthrough clips loop.
   */
  once?: boolean;
  /**
   * Download the clip once the page has loaded and gone quiet, so it plays straight away when
   * the visitor reaches it. Skipped when the browser asks to save data or is on a 2G link.
   */
  preloadInBackground?: boolean;
  /** Makes the picture a link (the portfolio card). The control stays outside it. */
  link?: { href: string; onClick?: MouseEventHandler<HTMLAnchorElement> };
  /** Classes for the wrapper; it fills its parent by default. */
  className?: string;
  /** Classes for the control, to place it. Default: bottom right, 12px in. */
  controlClassName?: string;
}

// Clips downloaded in the background, by address: a blob URL, or null when the download failed.
// Sanity's CDN answers cross-origin reads only for the origins in the project's CORS list, so a
// preview deploy gets null and the clip falls back to the browser's own preloading. Shared across
// mounts, so each clip is downloaded at most once per visit.
const downloads = new Map<string, Promise<string | null>>();

function download(src: string) {
  let pending = downloads.get(src);
  if (!pending) {
    pending = fetch(src, { mode: 'cors', credentials: 'omit' })
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => (blob ? URL.createObjectURL(blob) : null))
      .catch(() => null);
    downloads.set(src, pending);
  }
  return pending;
}

/** True when the visitor's browser asks for light data use: Save-Data, or a 2G connection. */
function savingData() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  return Boolean(connection?.saveData || /2g$/.test(connection?.effectiveType ?? ''));
}

/** Runs `run` once the page has finished loading and the browser is idle. Returns a cancel. */
function afterPageLoad(run: () => void) {
  let idle: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(run, { timeout: 3000 });
    else timer = setTimeout(run, 1500);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    window.removeEventListener('load', schedule);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (timer !== undefined) clearTimeout(timer);
  };
}

/**
 * A muted clip that plays while it's on screen. By default it loops and rests on its poster when
 * it isn't playing; with `once` it plays through a single time and holds its last frame. A
 * spinner shows while the clip is wanted but not yet moving. Under reduced motion it stays on the
 * poster until the visitor presses play. The control pauses, resumes and replays it, and the
 * visitor's choice holds while it scrolls in and out of view.
 */
export function LoopVideo({
  video,
  label,
  orientation = 'auto',
  eager = false,
  once = false,
  preloadInBackground = false,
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
  // The control's state, from the play and pause events.
  const [playing, setPlaying] = useState(false);
  // Frames are actually moving: false until the first 'playing', and again while it buffers.
  const [moving, setMoving] = useState(false);
  const [ended, setEnded] = useState(false);
  // The browser wouldn't start it on its own (iOS Low Power Mode, for one): it rests with the
  // play control showing and no spinner.
  const [refused, setRefused] = useState(false);
  // The background download, as a blob URL, and the browser's own preloading as the fallback.
  const [blobSrc, setBlobSrc] = useState<string | null>(null);
  const [warm, setWarm] = useState(false);
  // Set once the player has been asked to load from the clip's address; from then on the
  // source stays put, so a late download never makes it start over.
  const started = useRef(eager);

  const portrait = orientation === 'portrait' || (orientation === 'auto' && phone);
  const remoteSrc = portrait && video.portraitSrc ? video.portraitSrc : video.src;
  const src = blobSrc ?? remoteSrc;
  const poster = portrait && video.portraitPoster ? video.portraitPoster : video.poster;
  const wantsPlay = userPaused === null ? !reduce : !userPaused;
  const loading = wantsPlay && inView && !ended && !moving && !refused;

  // Play only while enough of it is on screen: a fifth for the loops, so a page of them doesn't
  // play at once; half for a clip that plays once, so the visitor sees it from the start.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: once ? 0.5 : 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  useEffect(() => {
    if (!preloadInBackground || savingData()) return;
    let cancelled = false;
    const cancel = afterPageLoad(() => {
      download(remoteSrc).then((url) => {
        if (cancelled || started.current) return;
        if (url) setBlobSrc(url);
        else setWarm(true);
      });
    });
    return () => {
      cancelled = true;
      cancel();
    };
  }, [preloadInBackground, remoteSrc]);

  /** Starts the clip; called from the control too, so iOS counts the tap as the gesture. */
  const play = (el: HTMLVideoElement) => {
    if (!blobSrc) started.current = true;
    el.play().then(
      () => setRefused(false),
      () => setRefused(true)
    );
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Set as a property too: React doesn't always write the muted attribute, and iOS only
    // plays a clip inline on its own when it is muted.
    el.muted = true;
    if (ended) return;
    if (wantsPlay && inView) play(el);
    else el.pause();
    // `play` reads blobSrc, which `src` already tracks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsPlay, inView, src, ended]);

  const onControl = () => {
    const el = ref.current;
    if (!el) return;
    if (ended || el.paused) {
      if (ended) {
        el.currentTime = 0;
        setEnded(false);
      }
      setUserPaused(false);
      play(el);
    } else {
      setUserPaused(true);
      el.pause();
    }
  };

  const action = ended ? 'Replay' : playing ? 'Pause' : 'Play';

  const picture = (
    <video
      ref={ref}
      src={src}
      // A clip that plays once opens on its intro, so a poster of the settled hero would flash
      // before it: the poster is only for visitors who turn motion off.
      poster={once && !reduce ? undefined : poster}
      muted
      loop={!once}
      playsInline
      preload={eager || blobSrc || warm ? 'auto' : 'none'}
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onPlaying={() => setMoving(true)}
      onWaiting={() => setMoving(false)}
      onEnded={() => {
        setEnded(true);
        setMoving(false);
      }}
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
      {/* The spinner waits a beat before it shows, so a clip that's ready doesn't flash it. */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-[var(--ease-out)]',
          loading ? 'opacity-100 delay-300' : 'opacity-0'
        )}
      >
        <span className={cn('size-8 rounded-full border-2 border-white/20 border-t-white', loading && 'motion-safe:animate-spin')} />
      </div>
      <button
        type="button"
        onClick={onControl}
        aria-label={`${action} ${label}`}
        className={cn(
          'absolute right-3 bottom-3 z-10 inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-night/80 text-white',
          'transition-[background-color,scale] duration-150 ease-[var(--ease-out)] hover:bg-night active:scale-[0.94] active:transform-none',
          focusRing,
          controlClassName
        )}
      >
        {action === 'Replay' ? (
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71L2.75 5.8" />
            <path d="M2.75 2.75V5.8H5.8" />
          </svg>
        ) : action === 'Pause' ? (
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
