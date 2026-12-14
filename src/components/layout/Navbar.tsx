import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '../../hooks/useGSAP';
import { navLinks, siteConfig, type NavLink } from '../../config/site';
import { cn, focusRing, focusRings, isPlainClick, scrollToSection, sectionHash, sectionHref } from '../../lib/utils';
import { Action } from '../ui/Action';
import { HLMark } from '../ui/HLMark';
import type { Tone } from '../ui/system';

interface NavbarProps {
  /**
   * False holds the bar out of sight while the home intro plays; it slides in when this
   * turns true. Default true (it slides in on mount). Never hides it under reduced motion.
   */
  revealed?: boolean;
  /**
   * A page's own in-page links, in place of the home page's sections (the giveaway's Prize, How it
   * works...). They scroll in place and are marked as their section passes, as on the home page.
   */
  links?: NavLink[];
  /** The pill's label and in-page target, in place of "Get in touch" to the home page's contact form. */
  action?: NavLink;
}

const CONTACT_ACTION: NavLink = { label: 'Get in touch', href: '#contact' };

/* ─── Ground detection ─────────────────────────────────────────────── */

type Rgba = [number, number, number, number];
let colourProbe: CanvasRenderingContext2D | null | undefined;
const colourCache = new Map<string, Rgba | null>();

/** Any computed CSS colour (rgb, oklch, color-mix...) as sRGB bytes and an alpha from 0 to 1. */
function toRgba(colour: string): Rgba | null {
  const cached = colourCache.get(colour);
  if (cached !== undefined) return cached;
  if (colourProbe === undefined) {
    colourProbe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  }
  let rgba: Rgba | null = null;
  if (colourProbe) {
    colourProbe.clearRect(0, 0, 1, 1);
    // An unparseable colour leaves the previous fill: reset it first so it reads as black, not stale.
    colourProbe.fillStyle = '#000';
    colourProbe.fillStyle = colour;
    colourProbe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = colourProbe.getImageData(0, 0, 1, 1).data;
    rgba = [r, g, b, a / 255];
  }
  colourCache.set(colour, rgba);
  return rgba;
}

/**
 * The ground under a point of the viewport, skipping the nav itself. Walking up from the
 * element there, a [data-ground] (NightBand, the hero) answers first; otherwise the first
 * background at least half opaque, by luminance, so a translucent card on night doesn't
 * read as paper. Paper when nothing says otherwise.
 */
function groundAt(x: number, y: number, skip: HTMLElement): Tone {
  const hit = document.elementsFromPoint(x, y).find((el) => !skip.contains(el));
  let el = hit instanceof HTMLElement ? hit : null;
  while (el && el !== document.body) {
    const declared = el.dataset.ground;
    if (declared === 'night' || declared === 'paper') return declared;
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
      const rgba = toRgba(bg);
      if (rgba && rgba[3] >= 0.5) {
        const luminance = (rgba[0] * 299 + rgba[1] * 587 + rgba[2] * 114) / 1000;
        return luminance < 128 ? 'night' : 'paper';
      }
    }
    el = el.parentElement;
  }
  return 'paper';
}

/* ─── Landing on /#section ─────────────────────────────────────────── */

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/**
 * Landing on "/#about" (from /privacy, or a shared link): once the page has loaded, jump to
 * the section, and hold it there while content above it settles (the portfolio's CMS
 * fetch, lazy mockups) for a few seconds or until the visitor scrolls on their own.
 */
function useLandOnHash(onHome: boolean) {
  useEffect(() => {
    if (!onHome) return;
    const hash = sectionHash(window.location.hash);
    if (!hash) return;

    let frame = 0;
    let release = 0;
    let observer: ResizeObserver | undefined;
    let held = true;
    const letGo = () => {
      held = false;
      observer?.disconnect();
    };
    const align = () => {
      if (held) scrollToSection(hash, 'auto');
    };
    const land = () => {
      frame = requestAnimationFrame(() => {
        align();
        observer = new ResizeObserver(align);
        observer.observe(document.body);
        release = window.setTimeout(letGo, 3000);
      });
    };

    USER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, letGo, { passive: true, once: true }));
    if (document.readyState === 'complete') land();
    else window.addEventListener('load', land, { once: true });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(release);
      observer?.disconnect();
      window.removeEventListener('load', land);
      USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, letGo));
    };
  }, [onHome]);
}

/* ─── Reduced motion ───────────────────────────────────────────────── */

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

/* ─── Styles ───────────────────────────────────────────────────────── */

const linkTones: Record<Tone, { idle: string; current: string; mark: string }> = {
  night: {
    idle: 'text-white/80 hover:text-white hover:bg-white/10',
    current: 'text-white bg-white/10',
    mark: 'text-white',
  },
  paper: {
    idle: 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-900/[0.05]',
    current: 'text-zinc-900 bg-zinc-900/[0.06]',
    mark: 'text-ink',
  },
};

/* ─── Navbar ───────────────────────────────────────────────────────── */

/**
 * The one nav, on every page: a fixed floating bar that reads the ground under it and
 * switches between paper and night. On the home page its links scroll in place and the
 * current section is marked (scroll-spy); elsewhere they go to "/#about" and so on.
 * Below md, a menu button opens a full-screen paper sheet, its pill at the foot.
 * A page can pass its own in-page `links` and `action` (the giveaway does).
 */
export function Navbar({ revealed = true, links, action }: NavbarProps) {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  // In-page: the links scroll this page and the passing section is marked.
  const inPage = onHome || Boolean(links);
  const items = links ?? navLinks;
  const pill = action ?? CONTACT_ACTION;
  // A page's own links point at its own sections; the home page's resolve to "/#id" elsewhere.
  const hrefFor = (hash: string) => (links ? hash : sectionHref(hash, pathname));
  const pillHref = action ? action.href : sectionHref(pill.href, pathname);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(onHome ? '#home' : null);
  const [ground, setGround] = useState<Tone>(onHome ? 'night' : 'paper');
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  // False when a sheet link scrolls the page: focus goes to the section, not back to the button.
  const restoreFocus = useRef(true);
  const sheetId = useId();
  const reduceMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion);

  // The open sheet is paper, so the bar over it is too.
  const tone: Tone = open ? 'paper' : ground;
  const tones = linkTones[tone];

  useLandOnHash(inPage);

  // Sample the ground behind the bar's centre, at most once a frame.
  const detectGround = useCallback(() => {
    const bar = barRef.current;
    const header = headerRef.current;
    if (!bar || !header) return;
    const rect = bar.getBoundingClientRect();
    setGround(groundAt(rect.left + rect.width / 2, rect.top + rect.height / 2, header));
  }, []);

  useEffect(() => {
    let frame = requestAnimationFrame(detectGround);
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(detectGround);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [detectGround]);

  // Scroll-spy: mark the section crossing the 40% line. In-page links only.
  useEffect(() => {
    if (!inPage) return;
    const sections = items
      .map((l) => document.getElementById(l.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(`#${entry.target.id}`);
        });
      },
      { rootMargin: '-40% 0px -60% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
    // `items` is a module constant or the page's own constant, so it never changes under a page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inPage]);

  // The bar slides in once revealed (after the home intro, or on mount elsewhere).
  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar) return;
      if (!revealed) {
        gsap.set(bar, { y: -24, opacity: 0 });
        return;
      }
      gsap.from(bar, { y: -24, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.1 });
    },
    [revealed],
    headerRef
  );

  // While the sheet is open: lock the page behind it and make it inert, move focus into the
  // sheet and keep Tab inside the header, close on Escape or on growing to the desktop
  // layout. On close, focus returns to the menu button.
  useEffect(() => {
    if (!open) return;
    const header = headerRef.current;
    const toggle = toggleRef.current;
    const siblings = header?.parentElement
      ? Array.from(header.parentElement.children).filter((el) => el !== header && !el.hasAttribute('inert'))
      : [];
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    siblings.forEach((el) => el.setAttribute('inert', ''));
    restoreFocus.current = true;
    sheetRef.current?.querySelector<HTMLElement>('a[href]')?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !header) return;
      const items = Array.from(header.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
        (el) => el.getClientRects().length > 0
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !header.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !header.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 768px)');
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onDesktop);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onDesktop);
      document.body.style.overflow = previousOverflow;
      siblings.forEach((el) => el.removeAttribute('inert'));
      if (restoreFocus.current) toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  /**
   * A link to a section. When the section is on this page a plain click scrolls there (after
   * closing the sheet, once the page is unlocked); otherwise the link navigates to "/#id".
   */
  const onSectionClick = (e: MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (!inPage || !isPlainClick(e) || !document.getElementById(hash.slice(1))) return;
    e.preventDefault();
    if (open) {
      restoreFocus.current = false;
      setOpen(false);
      requestAnimationFrame(() => scrollToSection(hash));
    } else {
      scrollToSection(hash);
    }
  };

  const onWordmarkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onHome || !isPlainClick(e)) return;
    e.preventDefault();
    if (open) {
      restoreFocus.current = false;
      setOpen(false);
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <header ref={headerRef}>
      {/* Inset 32px: 16px inside the hero band, which is itself 16px in from the viewport. */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-8 pt-8">
        <div ref={barRef} className="pointer-events-auto relative w-full max-w-[1600px] rounded-full">
          {/* The glass: one blur, and a paper and a night tint crossfaded (opacity only).
              Each tint keeps its text AA over anything behind it, even when the sample misreads
              the ground (an iframe, a busy mockup): night/70 over white, surface/85 over black. */}
          <span aria-hidden="true" className="absolute inset-0 rounded-full backdrop-blur-xl" />
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-0 rounded-full border border-zinc-200 bg-surface/85 transition-opacity duration-300 ease-[var(--ease-out)]',
              tone === 'paper' ? 'opacity-100' : 'opacity-0'
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-0 rounded-full border border-white/15 bg-night/70 transition-opacity duration-300 ease-[var(--ease-out)]',
              tone === 'night' ? 'opacity-100' : 'opacity-0'
            )}
          />

          <div className="relative flex h-16 items-center justify-between gap-4 pr-2.5 pl-5 lg:pl-6">
            <a
              href={onHome ? '#home' : '/'}
              onClick={onWordmarkClick}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full text-lg font-semibold font-stretch-semi-expanded tracking-[-0.02em]',
                focusRings[tone],
                tones.mark
              )}
            >
              <HLMark className="h-[0.95em]" />
              {siteConfig.name}
            </a>

            {/* Desktop nav */}
            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
              <ul className="flex items-center gap-1">
                {items.map((link) => {
                  const current = inPage && activeSection === link.href;
                  return (
                    <li key={link.href}>
                      <a
                        href={hrefFor(link.href)}
                        onClick={(e) => onSectionClick(e, link.href)}
                        aria-current={current ? 'true' : undefined}
                        className={cn(
                          'inline-flex min-h-11 items-center rounded-full px-4 text-sm',
                          'transition-[color,background-color] duration-200 ease-[var(--ease-out)]',
                          focusRings[tone],
                          current ? tones.current : tones.idle
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <Action href={pillHref} onClick={(e) => onSectionClick(e, pill.href)} tone={tone} className="ml-3">
                {pill.label}
              </Action>
            </nav>

            {/* Mobile menu button */}
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls={open ? sheetId : undefined}
              className={cn(
                'relative inline-flex size-11 flex-col items-center justify-center gap-1.5 rounded-full md:hidden',
                focusRings[tone],
                tones.mark
              )}
            >
              <span
                className={cn(
                  'block h-px w-6 bg-current transition-transform duration-300 ease-[var(--ease-out)]',
                  open && 'translate-y-[3.5px] rotate-45'
                )}
              />
              <span
                className={cn(
                  'block h-px w-6 bg-current transition-transform duration-300 ease-[var(--ease-out)]',
                  open && '-translate-y-[3.5px] -rotate-45'
                )}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu: a full-screen paper sheet under the bar. */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={sheetRef}
            id={sheetId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-0 z-40 overflow-y-auto bg-surface md:hidden"
          >
            {/* Flush with the bar's wordmark: the bar's 32px inset plus its 20px padding. */}
            <nav aria-label="Main" className="px-[3.25rem] pt-32 pb-12">
              <ul className="border-b border-zinc-200">
                {items.map((link, i) => {
                  const current = inPage && activeSection === link.href;
                  return (
                    <motion.li
                      key={link.href}
                      className="border-t border-zinc-200"
                      initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduceMotion ? 0 : 0.04 + i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <a
                        href={hrefFor(link.href)}
                        onClick={(e) => onSectionClick(e, link.href)}
                        aria-current={current ? 'true' : undefined}
                        className={cn(
                          'flex min-h-16 items-center justify-between rounded-sm text-3xl font-medium font-stretch-semi-expanded tracking-[-0.02em]',
                          focusRing,
                          current ? 'text-zinc-900' : 'text-zinc-600'
                        )}
                      >
                        {link.label}
                        {current && <span aria-hidden="true" className="size-2 rounded-full bg-emerald-600" />}
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
              {/* The pill at the foot of the sheet, so the one action is never more than a tap away. */}
              <motion.div
                className="mt-10"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduceMotion ? 0 : 0.04 + items.length * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <Action href={pillHref} onClick={(e) => onSectionClick(e, pill.href)}>
                  {pill.label}
                </Action>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
