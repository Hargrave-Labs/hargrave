import { useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../../hooks/useGSAP';
import { cn } from '../../lib/utils';
import { portalEntryHref } from '../../portal/routes';
import { Action } from '../ui/Action';
import { Container } from '../ui/Container';
import { TextLink } from '../ui/TextLink';
import { Lead, SectionHeading } from '../ui/Typography';
import { mutedTones } from '../ui/system';

gsap.registerPlugin(ScrollTrigger);

interface CTABannerProps {
  title?: string;
  description?: string;
  /** Outer spacing from the page. */
  className?: string;
}

/** The closing call to action, on paper between the night portfolio band and the night contact band: left-aligned, one action and one quiet link. */
export function CTABanner({
  title = 'Want a site like this for your business?',
  description = "Tell us what your business does and we'll show you what your site could look like. $500 to set up, then $99 a month.",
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
        <SectionHeading id={headingId} className="cta-anim max-w-[18ch]">
          {title}
        </SectionHeading>
        <Lead className="cta-anim mt-5">
          {description}
        </Lead>
        <div className="cta-anim mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Action href="#contact">
            Start a Conversation
          </Action>
          <TextLink href="#services">
            Explore Services
          </TextLink>
        </div>
        <p className={cn('cta-anim mt-8 text-sm font-light', mutedTones.paper)}>
          Already a client?{' '}
          <TextLink href={portalEntryHref()}>
            Log in to your portal →
          </TextLink>
        </p>
      </Container>
    </section>
  );
}
