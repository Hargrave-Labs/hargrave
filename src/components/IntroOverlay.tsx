import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '../hooks/useGSAP';
import { GrainOverlay } from './ui/GrainOverlay';
import { AuroraShader } from './ui/AuroraShader';
import { HERO_SCRIM } from './ui/heroScrim';

interface IntroOverlayProps {
  /** The hero band the intro settles into. Measured when the settle starts, so it matches at every breakpoint. */
  targetRef: RefObject<HTMLElement | null>;
  /** Just before the settle: mount the hero's own aurora, so it is compiled and drawing underneath by the hand-off. */
  onSettle: () => void;
  /** The intro has settled into the hero's shape and starts fading over it: start the hero's text reveal. */
  onComplete: () => void;
  /** The overlay has faded out: unmount it. */
  onExited: () => void;
}

// Timeline marks, in seconds.
const SETTLE_AT = 1.35; // the wordmark has landed and held
const SETTLE_FOR = 0.9;
const FADE_FOR = 0.4;

interface Shape {
  top: number;
  right: number;
  bottom: number;
  left: number;
  /** Corner radius of the top corners, and of the bottom ones (0 where the hero runs past the screen). */
  topRadius: number;
  bottomRadius: number;
}

const FULL_SCREEN: Shape = { top: 0, right: 0, bottom: 0, left: 0, topRadius: 0, bottomRadius: 0 };

/** The hero band as insets from the overlay's edges, with its rendered corner radius. */
function measureShape(overlay: HTMLElement, hero: HTMLElement | null): Shape {
  if (!hero) return FULL_SCREEN;
  const o = overlay.getBoundingClientRect();
  const r = hero.getBoundingClientRect();
  // Not on screen (a restored scroll could do it): fade out in place.
  if (r.bottom <= o.top || r.top >= o.bottom || r.width === 0) return FULL_SCREEN;
  const radius = parseFloat(getComputedStyle(hero).borderTopLeftRadius) || 0;
  return {
    top: Math.max(0, r.top - o.top),
    right: Math.max(0, o.right - r.right),
    bottom: Math.max(0, o.bottom - r.bottom),
    left: Math.max(0, r.left - o.left),
    topRadius: r.top >= o.top ? radius : 0,
    bottomRadius: r.bottom <= o.bottom ? radius : 0,
  };
}

/** The clip-path at progress p of the settle: 0 is the full screen, 1 is the hero band. */
function clipAt(shape: Shape, p: number) {
  const px = (n: number) => `${(n * p).toFixed(2)}px`;
  const top = px(shape.topRadius);
  const bottom = px(shape.bottomRadius);
  return `inset(${px(shape.top)} ${px(shape.right)} ${px(shape.bottom)} ${px(shape.left)} round ${top} ${top} ${bottom} ${bottom})`;
}

/**
 * The first-visit intro. The wordmark rises out of a full-screen aurora; then the whole
 * screen settles into the hero band (a clip-path tween to the band's measured edges and
 * corner radius) while the wordmark fades and the hero's headline shade and scrim ease in;
 * finally it fades over the hero and unmounts. Both canvases share one clock and lay the
 * field out over the hero's box (AuroraShader frameRef), so by the fade the overlay
 * already looks like the hero's background and the hand-off reads as one surface.
 */
export function IntroOverlay({ targetRef, onSettle, onComplete, onExited }: IntroOverlayProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  // The shader's headline shade, 0 (full-frame glow behind the wordmark) to 1 (the hero's).
  const gate = useRef(0);

  // Lock body scroll for the duration of the intro; always restored on unmount.
  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useGSAP(
    () => {
      const overlay = ref.current;
      if (!overlay) return;

      gsap.set('.intro-wordmark', { yPercent: 110 });
      gsap.set('.intro-period', { opacity: 0, scale: 0.5, transformOrigin: 'left center' });

      const settle = { p: 0 };
      let shape = FULL_SCREEN;

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = '';
          sessionStorage.setItem('hl-intro', '1');
          onExited();
        },
      });

      tl.to('.intro-wordmark', { yPercent: 0, duration: 0.8, ease: 'expo.out' }, 0.15)
        // The period snaps in with a tiny overshoot (transform-only, no reflow).
        .to('.intro-period', { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(3)' }, 0.72)
        // While the wordmark holds, start the hero's shader under the overlay, so its
        // compile lands on a still moment rather than on the settle.
        .call(onSettle, [], 0.95)
        // Settle: clip the full screen down to the hero band. clip-path, not scale, so
        // nothing distorts; the shape is read now, at its start.
        .to(
          settle,
          {
            p: 1,
            duration: SETTLE_FOR,
            ease: 'power3.inOut',
            onStart: () => {
              shape = measureShape(overlay, targetRef.current);
              // The scrim copy sits exactly on the hero band, as the hero's own does.
              const scrim = scrimRef.current;
              if (scrim) scrim.style.inset = `${shape.top}px ${shape.right}px ${shape.bottom}px ${shape.left}px`;
            },
            onUpdate: () => {
              overlay.style.clipPath = clipAt(shape, settle.p);
            },
          },
          SETTLE_AT
        )
        // The wordmark leaves early in the settle, drifting up. The dark pool that kept it
        // crisp hands over to the hero's own shade and scrim, so the overlay ends the settle
        // looking like the hero's background.
        .to('.intro-mark', { opacity: 0, y: -16, duration: SETTLE_FOR * 0.4, ease: 'power2.in' }, SETTLE_AT)
        .to('.intro-pool', { opacity: 0, duration: SETTLE_FOR, ease: 'power1.inOut' }, SETTLE_AT)
        .to(gate, { current: 1, duration: SETTLE_FOR, ease: 'power1.inOut' }, SETTLE_AT)
        .to('.intro-scrim', { opacity: 1, duration: SETTLE_FOR, ease: 'power1.inOut' }, SETTLE_AT)
        // Hand-off: fade over the hero, whose text reveal starts with the fade.
        .to(
          overlay,
          {
            opacity: 0,
            duration: FADE_FOR,
            ease: 'power1.inOut',
            onStart: () => {
              overlay.style.pointerEvents = 'none';
              onComplete();
            },
          },
          SETTLE_AT + SETTLE_FOR
        );

      // Any key, click, scroll or touch fast-forwards the intro instead of making the visitor
      // wait: the same sequence at five times the speed, so the hand-off into the hero still
      // happens (a jump to the end would skip it). A first Tab never lands on a hidden nav for long.
      const hurry = () => {
        tl.timeScale(5);
      };
      const events = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;
      events.forEach((type) => window.addEventListener(type, hurry, { once: true, passive: true }));
      return () => events.forEach((type) => window.removeEventListener(type, hurry));
    },
    [],
    ref
  );

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-night"
      style={{ WebkitTransform: 'translateZ(0)', clipPath: clipAt(FULL_SCREEN, 0) }}
      aria-hidden="true"
    >
      {/* The aurora behind the wordmark is the hero's: same clock, laid out over the hero's
          box. Its headline shade starts off (gate 0), so the glow fills the whole frame
          behind the centred wordmark, and eases in as the intro settles into the hero. */}
      <AuroraShader className="z-0" frameRef={targetRef} gateRef={gate} />
      {/* The hero's scrim, faded in over the settle and placed on the hero band then. */}
      <div ref={scrimRef} className="intro-scrim absolute inset-0 z-[1] opacity-0" style={{ background: HERO_SCRIM }} />
      <GrainOverlay />
      {/* Centred dark pool so the wordmark stays crisp over the glow. */}
      <div
        className="intro-pool absolute inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(48% 44% at 50% 52%, rgba(4,6,5,0.82) 0%, rgba(4,6,5,0.34) 52%, rgba(4,6,5,0) 80%)',
        }}
      />
      <div className="intro-mark relative z-10 overflow-hidden">
        <span
          className="intro-wordmark display-heading inline-block text-bone"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.05 }}
        >
          Hargrave Labs
          <span className="intro-period text-emerald-300/90">.</span>
        </span>
      </div>
    </div>
  );
}
