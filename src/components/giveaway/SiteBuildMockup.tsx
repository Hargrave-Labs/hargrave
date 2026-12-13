import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '../../hooks/useGSAP';
import { previewDomain } from '../../lib/giveaway';
import { prefersReducedMotion } from '../../lib/utils';

// The giveaway hero's picture of the prize: a website that builds itself as the page opens. A
// browser window arrives, types its address and lays in a nav, a headline, a picture and three
// cards; then the phone version slides up beside it, a pointer taps Book and the button confirms
// with a tick. Drawn in the site's own mockup materials (solid night panels, white-at-3% insets,
// zinc dots, one emerald accent), skeleton lines standing in for text. No captions, status words
// or tags (DESIGN.md: The No Status Tag Rule). It plays once; after that the two layers drift a few
// pixels with the pointer on desktop. Under reduced motion it simply stands finished.
// Once the visitor types their business name in the hero, the site carries it: in the address,
// the logo, the headline and on the phone, so the prize reads as theirs.

const bar = 'block rounded-full';

export function SiteBuildMockup({ name = '' }: { name?: string }) {
  const shown = name.trim();
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const wipe = { clipPath: 'inset(0 100% 0 0)' };
      const shown = { clipPath: 'inset(0 0% 0 0)' };
      const tl = gsap.timeline({ delay: 0.45, defaults: { ease: 'power3.out' } });
      tl.from(q('.sb-window'), { y: 32, opacity: 0, scale: 0.97, duration: 1, ease: 'expo.out' })
        .fromTo(q('.sb-url'), wipe, { ...shown, duration: 0.9, ease: 'steps(19)' }, '-=0.45')
        .from(q('.sb-nav > *'), { x: -8, opacity: 0, duration: 0.4, stagger: 0.06 }, '-=0.55')
        .fromTo(q('.sb-line'), wipe, { ...shown, duration: 0.55, stagger: 0.09, ease: 'power2.inOut' }, '-=0.15')
        .from(q('.sb-cta'), { scale: 0.85, opacity: 0, duration: 0.45, ease: 'expo.out' }, '-=0.2')
        .fromTo(
          q('.sb-media'),
          { clipPath: 'inset(0 0 100% 0 round 12px)' },
          { clipPath: 'inset(0 0 0% 0 round 12px)', duration: 0.75, ease: 'power2.inOut' },
          '-=0.5'
        )
        .from(q('.sb-card'), { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.35')
        .from(q('.sb-phone'), { y: 48, opacity: 0, duration: 0.9, ease: 'expo.out' }, '-=0.2')
        .from(q('.sb-phone-row'), { y: 8, opacity: 0, duration: 0.35, stagger: 0.06 }, '-=0.5')
        .fromTo(
          q('.sb-cursor'),
          { opacity: 0, x: 46, y: 64 },
          { opacity: 1, x: 0, y: 0, duration: 0.85, ease: 'power2.inOut' },
          '+=0.15'
        )
        .to(q('.sb-book'), { scale: 0.92, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' })
        .from(q('.sb-booked'), { scale: 0.5, opacity: 0, duration: 0.45, ease: 'expo.out' }, '-=0.05')
        .to(q('.sb-cursor'), { opacity: 0, duration: 0.45 }, '+=0.7');
    },
    [],
    root
  );

  // Depth: the window and the phone drift a few pixels toward the pointer, the phone further.
  useEffect(() => {
    const section = root.current?.closest('section');
    if (!section || !back.current || !front.current) return;
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const layers = [
      { x: gsap.quickTo(back.current, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(back.current, 'y', { duration: 0.9, ease: 'power3.out' }), depth: 6 },
      { x: gsap.quickTo(front.current, 'x', { duration: 0.9, ease: 'power3.out' }), y: gsap.quickTo(front.current, 'y', { duration: 0.9, ease: 'power3.out' }), depth: 14 },
    ];
    const move = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      for (const layer of layers) {
        layer.x(nx * layer.depth * 2);
        layer.y(ny * layer.depth * 2);
      }
    };
    const leave = () => layers.forEach((layer) => (layer.x(0), layer.y(0)));
    section.addEventListener('pointermove', move, { passive: true });
    section.addEventListener('pointerleave', leave);
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="relative mx-auto w-full max-w-[40rem] pr-8 pb-12 sm:pr-14 sm:pb-16">
      <div ref={back}>
        <div className="sb-window overflow-hidden rounded-3xl border border-white/10 bg-night">
          {/* Window bar: zinc dots and the address typing itself. */}
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <span className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2.5 rounded-full bg-white/20" />
              ))}
            </span>
            <span className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-full bg-white/[0.05] px-3 text-xs text-white/55 sm:max-w-[15rem]">
              <svg className="size-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 018 0v4" />
              </svg>
              <span className="sb-url truncate">{previewDomain(shown)}</span>
            </span>
          </div>

          <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
            <div className="sb-nav flex items-center gap-3">
              {shown ? (
                <span key="name" className="max-w-[9rem] truncate text-xs font-semibold tracking-[-0.01em] text-white/85 animate-[fadeIn_300ms_var(--ease-out)_both]">
                  {shown}
                </span>
              ) : (
                <span className={`${bar} h-3 w-14 bg-white/30`} />
              )}
              <span className="ml-auto hidden gap-3 sm:flex">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`${bar} h-2 w-9 bg-white/15`} />
                ))}
              </span>
              <span className="ml-auto h-6 w-16 rounded-full border border-white/20 sm:ml-0" />
            </div>

            <div className="grid grid-cols-5 items-center gap-4 sm:gap-5">
              <div className="col-span-3 space-y-2.5">
                {shown ? (
                  <span
                    key="name"
                    className="line-clamp-2 text-[clamp(1.1rem,2.3vw,2rem)] leading-[1.05] font-semibold tracking-[-0.035em] [overflow-wrap:anywhere] text-bone animate-[fadeIn_300ms_var(--ease-out)_both]"
                  >
                    {shown}
                  </span>
                ) : (
                  <>
                    <span className={`sb-line ${bar} h-3.5 w-[92%] bg-white/35 sm:h-4`} />
                    <span className={`sb-line ${bar} h-3.5 w-[68%] bg-white/35 sm:h-4`} />
                  </>
                )}
                <span className={`sb-line ${bar} mt-4 h-2 w-[84%] bg-white/15`} />
                <span className={`sb-line ${bar} h-2 w-[58%] bg-white/15`} />
                <span className="sb-cta mt-4 block h-7 w-20 rounded-full bg-bone sm:h-8 sm:w-24" />
              </div>
              <div className="sb-media relative col-span-2 aspect-[4/5] overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
                <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full text-white/15" viewBox="0 0 100 50" preserveAspectRatio="none" fill="currentColor">
                  <path d="M0 50 L30 18 L48 34 L66 12 L100 44 L100 50 Z" />
                </svg>
                <span className="absolute top-[18%] right-[22%] size-4 rounded-full bg-emerald-400/80" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="sb-card space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
                  <span className="block size-5 rounded-md border border-white/15" />
                  <span className={`${bar} h-2 w-[80%] bg-white/25`} />
                  <span className={`${bar} h-1.5 w-[60%] bg-white/12`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* The phone version, overlapping the window's lower right corner. */}
      <div ref={front} className="absolute right-0 bottom-0 w-[46%] max-w-[12.5rem] sm:w-[36%]">
        <div className="sb-phone relative rounded-[1.75rem] border border-white/15 bg-night p-1.5">
          <div className="space-y-2.5 rounded-[1.4rem] bg-white/[0.04] p-3">
            <span className="mx-auto block h-1 w-8 rounded-full bg-white/20" />
            {shown ? (
              <span className="sb-phone-row line-clamp-2 text-[13px] leading-tight font-semibold tracking-[-0.02em] [overflow-wrap:anywhere] text-bone">
                {shown}
              </span>
            ) : (
              <>
                <span className={`sb-phone-row ${bar} h-2.5 w-[86%] bg-white/35`} />
                <span className={`sb-phone-row ${bar} h-2.5 w-[62%] bg-white/35`} />
              </>
            )}
            <span className="sb-phone-row block aspect-[5/3] rounded-lg border border-white/10 bg-white/[0.05]" />
            <div className="sb-phone-row grid grid-cols-3 gap-1.5 pt-1">
              <span className="flex h-6 items-center justify-center rounded-full border border-white/20 text-[9px] text-white/70">Call</span>
              <span className="flex h-6 items-center justify-center rounded-full border border-white/20 text-[9px] text-white/70">Quote</span>
              <span className="sb-book relative flex h-6 items-center justify-center rounded-full bg-bone text-[9px] font-medium text-night">
                Book
                <span className="sb-booked absolute inset-0 flex items-center justify-center rounded-full bg-emerald-400 text-night">
                  <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <svg className="sb-cursor absolute top-3 left-4 size-5 opacity-0 drop-shadow-none" viewBox="0 0 24 24">
                  <path d="M5 3l14 8-6.5 1.5L9 19z" fill="#f4f5f2" stroke="#0a0b0a" strokeWidth={1.5} strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
