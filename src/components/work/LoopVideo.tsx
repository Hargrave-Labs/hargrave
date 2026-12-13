import { useEffect, useRef, useState, type MouseEventHandler } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import type { WorkVideo } from '../../lib/work';
import { cn, focusRing } from '../../lib/utils';

const PHONE = '(max-width: 767px)';
const REDUCE = '(prefers-reduced-motion: reduce)';
/**
 * How long a clip may be wanted on screen without starting before it gives up and shows its
 * still: long enough for a slow phone connection to start an 8-second clip, short enough that a
 * host that never answers doesn't leave a spinner turning.
 */
const STALL_MS = 6000;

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
   * Show the play, pause and replay control (default). Without it (the portfolio cards) the clip
   * starts on its own as it comes into view, plays again each time the visitor scrolls back to it,
   * and shows a still whenever it can't play: under reduced motion, when the browser won't start
   * it, or when it fails to load.
   */
  controls?: boolean;
  /**
   * Download the clip once the page has loaded and gone quiet, so it plays straight away when
   * the visitor reaches it. Skipped when the browser asks to save data or is on a 2G link.
   */
  preloadInBackground?: boolean;
  /**
   * Download the clip only once it comes within a screen of view, so nothing is fetched for a
   * visitor who never scrolls that far, yet it's ready by the time it's on screen. For pages where
   * the clips are far down and most visitors are on phones (the giveaway). Same data-saving rule.
   */
  preloadWhenNear?: boolean;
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
 * visitor's choice holds while it scrolls in and out of view. With `controls={false}` there is
 * no control: see that prop. If the clip fails to load, or hasn't started STALL_MS after it was
 * wanted, a still from the site's own files (`video.still`, else the poster) covers it for good.
 */
export function LoopVideo({
  video,
  label,
  orientation = 'auto',
  eager = false,
  once = false,
  controls = true,
  preloadInBackground = false,
  preloadWhenNear = false,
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
  // The browser wouldn't start it on its own (iOS Low Power Mode, for one): it rests on its
  // poster, with the play control showing when there is one, and no spinner.
  const [refused, setRefused] = useState(false);
  // The clip couldn't be loaded at all (a network error, or its host refusing it, as Sanity does
  // past its plan's cap), or it was wanted on screen and hadn't started after STALL_MS (a host
  // that never answers). Either way the still, a static file of the site's own, stands in for it.
  const [failed, setFailed] = useState(false);
  const [stalled, setStalled] = useState(false);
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
  const still =
    portrait && video.portraitPoster ? (video.portraitStill ?? video.portraitPoster) : (video.still ?? video.poster);
  // The clip can't be shown: the still covers it, with no spinner and no control.
  const broken = failed || stalled;
  const loading = wantsPlay && inView && !ended && !moving && !refused && !broken;
  // Without a control there's no replay button, so a clip that has ended plays again the next
  // time the visitor scrolls back to it.
  const replayOnReturn = once && !controls;

  // Play only while enough of it is on screen: a fifth for the loops, so a page of them doesn't
  // play at once; half for a clip that plays once, so the visitor sees it from the start. The
  // share is read from the ratio, since isIntersecting is true from the first pixel.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const share = once ? 0.5 : 0.2;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting && entry.intersectionRatio >= share - 0.01);
        if (replayOnReturn && !entry.isIntersecting && el.ended) {
          el.currentTime = 0;
          setEnded(false);
        }
      },
      { threshold: [0, share] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, replayOnReturn]);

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

  useEffect(() => {
    const el = ref.current;
    if (!preloadWhenNear || !el || savingData()) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        download(remoteSrc).then((url) => {
          if (cancelled || started.current) return;
          if (url) setBlobSrc(url);
          else setWarm(true);
        });
      },
      { rootMargin: '100% 0px' }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [preloadWhenNear, remoteSrc]);

  // Give up on a clip that's wanted on screen but hasn't started within STALL_MS.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      setStalled(true);
      ref.current?.pause();
    }, STALL_MS);
    return () => clearTimeout(timer);
  }, [loading]);

  /** Starts the clip; called from the control too, so iOS counts the tap as the gesture. */
  const play = (el: HTMLVideoElement) => {
    if (!blobSrc) started.current = true;
    el.play().then(
      () => setRefused(false),
      // A pause before it got going (scrolled away) aborts the play; that isn't a refusal.
      (error: unknown) => {
        if ((error as { name?: string } | null)?.name !== 'AbortError') setRefused(true);
      }
    );
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Set as a property too: React doesn't always write the muted attribute, and iOS only
    // plays a clip inline on its own when it is muted.
    el.muted = true;
    if (ended) return;
    if (wantsPlay && inView && !broken) play(el);
    else el.pause();
    // `play` reads blobSrc, which `src` already tracks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsPlay, inView, src, ended, broken]);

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
    <>
      <video
        ref={ref}
        src={src}
        // A clip that plays once opens on its intro, so a poster of the settled hero would flash
        // before it: the poster is only for when it can't play (motion off, refused, or failed).
        poster={once && !reduce && !refused && !failed ? undefined : poster}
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
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {broken && <img src={still} alt="" aria-hidden="true" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
    </>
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
      {controls && !broken && (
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
      )}
    </div>
  );
}
