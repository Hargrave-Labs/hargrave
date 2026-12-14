import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface AuroraGlowProps {
  /** Extra classes for positioning; the parent controls stacking (z-index). */
  className?: string;
  /**
   * True (default): the glow sits right and low, keeping the top-left clear for a heading,
   * as the hero's shader does. False: fuller and centred, for a frame with nothing to protect.
   */
  gated?: boolean;
  /** Strength from 0 to 1. 1 is the hero's no-WebGL fallback; a band behind copy reads calmer lower. Default 1. */
  intensity?: number;
}

const GATED = [
  {
    background: 'radial-gradient(42% 42% at 80% 74%, rgba(16,185,129,0.42) 0%, transparent 62%)',
    drift: 'aurora-drift-a',
    blur: 40,
  },
  {
    background:
      'radial-gradient(46% 46% at 96% 98%, rgba(94,234,212,0.30) 0%, transparent 60%), radial-gradient(36% 36% at 66% 42%, rgba(45,212,191,0.24) 0%, transparent 58%)',
    drift: 'aurora-drift-b',
    blur: 52,
  },
];

const FULL = [
  {
    background: 'radial-gradient(55% 55% at 60% 55%, rgba(16,185,129,0.40) 0%, transparent 62%)',
    drift: 'aurora-drift-a',
    blur: 46,
  },
  {
    background:
      'radial-gradient(50% 50% at 32% 68%, rgba(45,212,191,0.26) 0%, transparent 60%), radial-gradient(45% 45% at 88% 32%, rgba(94,234,212,0.24) 0%, transparent 58%)',
    drift: 'aurora-drift-b',
    blur: 54,
  },
];

/**
 * The CSS aurora: slow-drifting blurred emerald, teal and cyan-mint light, the same green
 * world as the hero's WebGL shader at a fraction of the cost. Every NightBand carries it,
 * and AuroraShader falls back to it without WebGL. It fills its positioned parent and is
 * decorative. The drift is transform-only, and it holds still under reduced motion (index.css).
 *
 * Two things keep it cheap. Each blob is a drifting layer holding a blurred child rather than one
 * element that both drifts and blurs: the blur is then drawn once into the layer's pixels, where
 * on the drifting element itself the browser redraws the blur every frame (in Chrome, about
 * three times the compositor's work). The picture is the same, since a blur is applied before
 * the element's transform either way. And the drift runs only while the band is on screen.
 */
export function AuroraGlow({ className, gated = true, intensity = 1 }: AuroraGlowProps) {
  const blobs = gated ? GATED : FULL;
  const opacity = Math.min(1, Math.max(0, intensity));
  const ref = useRef<HTMLDivElement>(null);
  // Off screen the drift pauses where it is (and gives up its layer), and picks up from there.
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 block overflow-hidden', className)}
      style={opacity < 1 ? { opacity } : undefined}
    >
      {blobs.map((blob) => (
        <div
          key={blob.drift}
          className={cn('absolute', blob.drift)}
          style={{
            inset: '-25%',
            animationPlayState: onScreen ? 'running' : 'paused',
            willChange: onScreen ? undefined : 'auto',
          }}
        >
          <div className="absolute inset-0" style={{ background: blob.background, filter: `blur(${blob.blur}px)` }} />
        </div>
      ))}
    </div>
  );
}
