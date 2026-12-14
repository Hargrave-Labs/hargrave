import { useEffect, useId, useRef, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/utils';

// The taste kit's liquid-type moment, in React: a very large line that ripples like type seen
// through water wherever the pointer crosses it, settling back to crisp type within about a
// second. One SVG displacement filter, put on only while the ripple is alive, so at rest it's
// plain selectable text that costs nothing. Touch screens and reduced motion: plain type.

export function LiquidType({ id, className, children, strength = 1, reach = 0.3 }: {
  id?: string;
  className?: string;
  children: ReactNode;
  /** How far the letters are pushed, 0.3 to 1.6. */
  strength?: number;
  /** The ripple's reach as a share of the line's width, 0.1 to 0.6. */
  reach?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const type = useRef<HTMLHeadingElement>(null);
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    const root = host.current;
    const line = type.current;
    if (!root || !line) return;
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (typeof SVGFEDisplacementMapElement === 'undefined') return;

    const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const push = clamp(strength, 0.3, 1.6);
    const spread = clamp(reach, 0.1, 0.6);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;pointer-events:none';
    svg.innerHTML = `<filter id="${filterId}" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.013" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.append(svg);
    const turbulence = svg.querySelector('feTurbulence')!;
    const displace = svg.querySelector('feDisplacementMap')!;

    let energy = 0;
    let frame = 0;
    let on = false;
    let lastX = 0;
    let lastY = 0;
    let hasLast = false;
    let clock = 0;
    let px = 0.5;

    const apply = () => {
      const scale = Math.min(44, energy) * push;
      if (scale < 0.6) {
        if (on) {
          line.style.filter = '';
          on = false;
        }
        return false;
      }
      displace.setAttribute('scale', scale.toFixed(1));
      // The map drifts with the pointer's place and the clock, so the ripple flows rather than sits.
      const dx = 0.006 + (px - 0.5) * 0.002;
      const dy = 0.013 + Math.sin(clock / 700) * 0.003;
      turbulence.setAttribute('baseFrequency', `${dx.toFixed(4)} ${dy.toFixed(4)}`);
      if (!on) {
        line.style.filter = `url(#${filterId})`;
        on = true;
      }
      return true;
    };

    const tick = (now: number) => {
      frame = 0;
      clock = now;
      energy *= 0.93;
      if (apply()) frame = requestAnimationFrame(tick);
      else energy = 0;
    };

    const move = (e: PointerEvent) => {
      const r = line.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const inside = x > -r.width * 0.04 && x < r.width * 1.04 && y > -r.height * 0.2 && y < r.height * 1.2;
      if (!inside) {
        hasLast = false;
        return;
      }
      px = clamp(x / r.width);
      if (hasLast) {
        const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        energy = Math.min(44, energy + Math.min(9, speed * 0.3) * (0.5 + spread));
      }
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => {
      hasLast = false;
    };

    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      if (frame) cancelAnimationFrame(frame);
      line.style.filter = '';
      svg.remove();
    };
  }, [filterId, strength, reach]);

  return (
    <div ref={host} className="cursor-default">
      <h2 ref={type} id={id} className={className}>
        {children}
      </h2>
    </div>
  );
}
