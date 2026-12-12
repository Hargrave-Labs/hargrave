import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '../hooks/useGSAP';
import { Action } from '../components/ui/Action';
import { AuroraShader } from '../components/ui/AuroraShader';
import { Container } from '../components/ui/Container';
import { GrainOverlay } from '../components/ui/GrainOverlay';
import { HERO_SCRIM } from '../components/ui/heroScrim';
import { TextLink } from '../components/ui/TextLink';
import { Lead } from '../components/ui/Typography';

const HEADLINE_SENTENCE = 'We build the software and automation your business runs on.';

interface HeroProps {
  /** True once the intro has settled into the hero (or at once on repeat visits): runs the text reveal. */
  introReady: boolean;
  /**
   * True once the hero's WebGL aurora may start. The intro turns it on as it begins to
   * settle, so the shader is already drawing underneath at the hand-off. Defaults to introReady.
   */
  auroraReady?: boolean;
  /** The hero band, for the intro to measure as the shape it settles into. */
  sectionRef?: RefObject<HTMLElement | null>;
}

export default function Hero({ introReady, auroraReady = introReady, sectionRef }: HeroProps) {
  const ownRef = useRef<HTMLElement>(null);
  const ref = sectionRef ?? ownRef;
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useGSAP(() => {
    if (!ref.current) return;

    if (!introReady) {
      // Hold everything in its pre-reveal state until the intro hands off. useGSAP skips
      // this callback under reduced motion, so those visitors never have content hidden.
      gsap.set('.hero-line', { yPercent: 110 });
      gsap.set('.hero-sub', { y: 14, opacity: 0 });
      gsap.set('.hero-cta', { y: 10, opacity: 0 });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    tl.from('.hero-line', { yPercent: 110, duration: 0.85, ease: 'expo.out', stagger: 0.07 })
      .from('.hero-sub', { y: 14, opacity: 0, duration: 0.48 }, '-=0.38')
      .from('.hero-cta', { y: 10, opacity: 0, duration: 0.42, stagger: 0.07 }, '-=0.33');
  }, [introReady], ref);

  // Magnetic CTA: nudge the primary pill toward the cursor on fine-pointer/hover devices.
  useEffect(() => {
    const cta = ctaRef.current;
    if (!cta) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const MAX_OFFSET = 6;
    const xTo = gsap.quickTo(cta, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(cta, 'y', { duration: 0.4, ease: 'power3.out' });

    const handleMove = (e: MouseEvent) => {
      const rect = cta.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(gsap.utils.clamp(-MAX_OFFSET, MAX_OFFSET, relX * 0.4));
      yTo(gsap.utils.clamp(-MAX_OFFSET, MAX_OFFSET, relY * 0.4));
    };

    const handleLeave = () => {
      gsap.to(cta, { x: 0, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    };

    cta.addEventListener('mousemove', handleMove);
    cta.addEventListener('mouseleave', handleLeave);

    return () => {
      cta.removeEventListener('mousemove', handleMove);
      cta.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <section
      id="home"
      ref={ref}
      data-ground="night"
      className="relative mx-4 mt-4 mb-4 flex min-h-[calc(100svh-2rem)] flex-col overflow-hidden rounded-[2.5rem] bg-night"
      style={{ WebkitTransform: 'translateZ(0)', colorScheme: 'dark' }}
    >
      {/* Living background: the night ground (also the fallback while WebGL is unavailable),
          the WebGL aurora shader, a legibility scrim, then filmic grain. */}
      <div className="absolute inset-0" style={{ WebkitTransform: 'translateZ(0)' }}>
        {/* The WebGL context starts only once the intro has begun to settle into the hero, so
            the two never compete during the intro itself; the night ground covers it till then. */}
        {auroraReady && <AuroraShader className="z-[1]" />}
        {/* Legibility scrim for the headline (see HERO_SCRIM). */}
        <div className="absolute inset-0 z-[2]" style={{ background: HERO_SCRIM }} />
      </div>

      <GrainOverlay />

      <Container className="hero-fit relative z-10 flex w-full flex-1 flex-col justify-center">
        <div>
          {/* Editorial serif headline: full width, masked line reveal, controlled breaks per breakpoint */}
          <h1
            className="hero-title home-title display-heading text-bone"
            aria-label={HEADLINE_SENTENCE}
          >
            {/* Desktop (md+): two lines, second line indented */}
            <span className="hidden md:block" aria-hidden="true">
              <span className="block overflow-hidden">
                <span className="hero-line inline-block whitespace-nowrap">
                  We build the software and automation
                </span>
              </span>
              <span className="block overflow-hidden md:ml-[1em]">
                <span className="hero-line inline-block whitespace-nowrap">
                  your business runs on<span className="text-emerald-300/90">.</span>
                </span>
              </span>
            </span>

            {/* Mobile (below md): three lines, flush left */}
            <span className="md:hidden" aria-hidden="true">
              <span className="block overflow-hidden">
                <span className="hero-line inline-block whitespace-nowrap">We build the software</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line inline-block whitespace-nowrap">and automation your</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line inline-block whitespace-nowrap">
                  business runs on<span className="text-emerald-300/90">.</span>
                </span>
              </span>
            </span>
          </h1>

          {/* Concrete subhead with a point of view, capped ~60ch */}
          <Lead tone="night" className="hero-sub hero-squeeze mt-[clamp(1.25rem,3.5svh,2rem)] max-w-xl md:text-xl max-sm:[@media(max-height:600px)]:text-base">
            Hargrave Labs is an AI automation and web engineering studio. We design,
            build, and ship production systems that make small teams move like large ones.
          </Lead>

          {/* One decisive action, one quiet link */}
          <div className="hero-cta mt-[clamp(1.5rem,5svh,2.75rem)] flex flex-wrap items-center gap-x-8 gap-y-4">
            <Action ref={ctaRef} href="#contact" tone="night">
              Book a consult
            </Action>
            <TextLink href="#services" tone="night" arrow className="max-sm:[@media(max-height:600px)]:hidden">
              See our capabilities
            </TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
