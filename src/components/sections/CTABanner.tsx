import { useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../../hooks/useGSAP';
import { cn } from '../../lib/utils';
import { portalEntryHref } from '../../portal/routes';
import { Action } from '../ui/Action';
import { LiquidType } from '../ui/LiquidType';
import { Container } from '../ui/Container';
import { TextLink } from '../ui/TextLink';
import { Lead } from '../ui/Typography';
import { mutedTones } from '../ui/system';

gsap.registerPlugin(ScrollTrigger);

interface CTABannerProps {
  title?: string;
  description?: string;
  /** Outer spacing from the page. */
  className?: string;
}

/**
 * The closing call to action, on paper between the night portfolio band and the night contact band:
 * left-aligned at statement scale (display type, as the giveaway's statement, and rippling under a
 * fine pointer as it does), one action and one quiet link. Still the section's h2, so the outline
 * reads the same.
 */
export function CTABanner({
  title = "Let’s build something exceptional",
  description = "Ready to transform your business with AI automation or a world-class website? We’d love to hear from you.",
  className,
}: CTABannerProps) {
  const ref = useRef<HTMLElement>(null);
  const headingId = useId();

  useGSAP(() => {
    if (!ref.current) return;
    gsap.from(ref.current.querySelectorAll('.cta-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
    });
  }, [], ref);

  return (
    <section ref={ref} aria-labelledby={headingId} className={cn('mx-4 py-24 lg:py-32', className)}>
      <Container>
        {/* Set large, as the giveaway's statement, and like it the type ripples under a fine pointer. */}
        <LiquidType
          id={headingId}
          className="cta-anim display-heading max-w-[10.5em] text-[clamp(2.5rem,0.9rem+6.2vw,7.5rem)] leading-[0.98] tracking-[-0.035em] text-ink"
        >
          {title}
        </LiquidType>
        <Lead className="cta-anim mt-8">
          {description}
        </Lead>
        <div className="cta-anim mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Action href="#contact">
            Get in touch
          </Action>
          <TextLink href="#services">
            Explore services
          </TextLink>
        </div>
        <p className={cn('cta-anim mt-8 text-sm', mutedTones.paper)}>
          Already a client?{' '}
          <TextLink href={portalEntryHref()}>
            Log in to your portal →
          </TextLink>
        </p>
      </Container>
    </section>
  );
}
