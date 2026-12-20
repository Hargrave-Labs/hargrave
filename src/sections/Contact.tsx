import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { ContactForm } from '../components/contact/ContactForm';
import { Container } from '../components/ui/Container';
import { IconTile } from '../components/ui/IconTile';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { mutedTones } from '../components/ui/system';
import { siteConfig } from '../config/site';
import { prefillEnquiry } from '../lib/contact';
import { captureTracking } from '../lib/tracking';
import { cn, isPlainClick, prefersReducedMotion, scrollToSection } from '../lib/utils';

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
  email:
    'M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75',
  phone:
    'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z',
  calendar:
    'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
  check: 'M5 13l4 4L19 7',
};

/** One way to reach us: the icon tile, a quiet label, then the detail. Only the link in it answers the pointer. */
const contactItem = 'flex items-center gap-4';
const contactLabel = cn('text-sm', mutedTones.night);

const FORM_ID = 'contact-form';
const INTRO_MESSAGE = 'I’d like a 15-minute intro call.';

/**
 * "Book a 15-min intro" asks through the form: it suggests the message (only while the message is
 * empty) and takes the visitor to the form's first field. There's no booking service behind it.
 */
function bookIntro(e: MouseEvent<HTMLAnchorElement>) {
  if (!isPlainClick(e)) return;
  e.preventDefault();
  prefillEnquiry(INTRO_MESSAGE);
  const form = document.getElementById(FORM_ID);
  form?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
  // The step's own first control (Steps marks it), not the step header's Back button before it.
  form?.querySelector<HTMLElement>('[data-step-focus]')?.focus({ preventScroll: true });
}

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const headingId = useId();
  const [submitted, setSubmitted] = useState(false);
  const sentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!ref.current) return;
    gsap.from(ref.current.querySelectorAll('.contact-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: ref.current, start: 'top 80%', once: true },
    });
  }, [], ref);

  // Keep the ad tags from the link the visitor arrived on (for this visit only), for the enquiry.
  useEffect(() => {
    captureTracking();
  }, []);

  // The thank-you replaces the form: move focus to it so it's read out.
  useEffect(() => {
    if (submitted) sentRef.current?.focus();
  }, [submitted]);

  return (
    <NightBand id="contact" ref={ref} aria-labelledby={headingId} className="mb-4 py-20 lg:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24">
          {/* Left — info */}
          <div>
            <SectionHeading id={headingId} tone="night" className="contact-anim">
              Get in touch
            </SectionHeading>
            <Lead tone="night" className="contact-anim mt-5">
              Have a project in mind or questions about our services? Our team is
              ready to help you build something exceptional.
            </Lead>

            <ul className="contact-anim mt-12 space-y-6">
              <li className={contactItem}>
                <IconTile path={ICONS.email} tone="night" />
                <div className="min-w-0">
                  <p className={contactLabel}>Email</p>
                  <TextLink
                    href={`mailto:${siteConfig.email}`}
                    tone="night"
                    className="text-base [overflow-wrap:anywhere]"
                  >
                    {siteConfig.email}
                  </TextLink>
                </div>
              </li>

              <li className={contactItem}>
                <IconTile path={ICONS.phone} tone="night" />
                <div>
                  <p className={contactLabel}>Phone</p>
                  <TextLink href={`tel:${siteConfig.phoneHref}`} tone="night" className="text-base whitespace-nowrap tabular-nums">
                    {siteConfig.phone}
                  </TextLink>
                </div>
              </li>

              <li className={contactItem}>
                <IconTile path={ICONS.calendar} tone="night" />
                <div>
                  <p className={contactLabel}>Schedule a call</p>
                  <TextLink href={`#${FORM_ID}`} tone="night" onClick={bookIntro} className="text-base">
                    Book a 15-min intro
                  </TextLink>
                </div>
              </li>
            </ul>
          </div>

          {/* Right — form */}
          <div id={FORM_ID} className="contact-anim scroll-mt-28">
            {submitted ? (
              <div
                ref={sentRef}
                tabIndex={-1}
                role="status"
                className="flex h-full flex-col items-start justify-center py-16 outline-none animate-[fadeIn_500ms_var(--ease-out)_both]"
              >
                <IconTile path={ICONS.check} tone="night" className="text-emerald-300" />
                <Subheading tone="night" className="mt-5">Message sent</Subheading>
                <Body tone="night" className="mt-2">We’ll be in touch within 24 hours.</Body>
                <TextLink
                  href="#portfolio"
                  tone="night"
                  arrow
                  className="mt-6"
                  onClick={(e) => {
                    if (isPlainClick(e) && scrollToSection('#portfolio')) e.preventDefault();
                  }}
                >
                  See our recent work
                </TextLink>
              </div>
            ) : (
              <ContactForm onSent={() => setSubmitted(true)} />
            )}
          </div>
        </div>
      </Container>
    </NightBand>
  );
}
