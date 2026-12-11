import { useId, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { Action } from '../components/ui/Action';
import { Container } from '../components/ui/Container';
import { Field } from '../components/ui/Field';
import { IconTile } from '../components/ui/IconTile';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Eyebrow, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { mutedTones } from '../components/ui/system';
import { siteConfig } from '../config/site';
import { cn } from '../lib/utils';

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

/** One way to reach us: the icon tile, a quiet label, then the detail. Nudges right on hover. */
const contactItem = 'flex items-center gap-4 transition-[translate] duration-200 ease-[var(--ease-out)] hover:translate-x-1';
const contactLabel = cn('text-xs', mutedTones.night);

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const headingId = useId();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const data = new FormData(e.currentTarget);
    try {
      await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <NightBand id="contact" ref={ref} aria-labelledby={headingId} className="mb-4 py-20 lg:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24">
          {/* Left — info */}
          <div>
            <Eyebrow tone="night" className="contact-anim">Get Started</Eyebrow>
            <SectionHeading id={headingId} tone="night" className="contact-anim mt-4">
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
                  <p className={contactLabel}>Schedule a Call</p>
                  <p className="flex min-h-11 items-center text-base font-medium text-bone">Book a 15-min intro</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Right — form */}
          <div className="contact-anim">
            {submitted ? (
              <div
                role="status"
                className="flex h-full flex-col items-start justify-center py-16 animate-[fadeIn_500ms_var(--ease-out)_both]"
              >
                <IconTile path={ICONS.check} tone="night" className="text-emerald-300" />
                <Subheading tone="night" className="mt-5">Message Sent</Subheading>
                <Body tone="night" className="mt-2">We'll be in touch within 24 hours.</Body>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <input type="hidden" name="access_key" value="87c30b6d-7ab7-48b0-942d-89535f0216ed" />
                <input type="hidden" name="subject" value="New enquiry from Hargrave Labs website" />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Field
                    tone="night"
                    label="First Name"
                    id="first_name"
                    name="first_name"
                    placeholder="John"
                    autoComplete="given-name"
                    required
                  />
                  <Field
                    tone="night"
                    label="Last Name"
                    id="last_name"
                    name="last_name"
                    placeholder="Smith"
                    autoComplete="family-name"
                  />
                </div>
                <Field
                  tone="night"
                  label="Work Email"
                  id="email"
                  name="email"
                  type="email"
                  placeholder="john.smith@company.com"
                  autoComplete="email"
                  required
                />
                <Field
                  tone="night"
                  as="select"
                  label="Company Size"
                  id="company_size"
                  name="company_size"
                  defaultValue=""
                  // "Select..." reads as a placeholder (white/55) until a size is picked.
                  controlClassName="has-[option:checked:disabled]:text-white/55 [&_option]:bg-zinc-900 [&_option]:text-white"
                >
                  <option value="" disabled>Select...</option>
                  <option>1-10 employees</option>
                  <option>11-50 employees</option>
                  <option>51-200 employees</option>
                  <option>200+ employees</option>
                </Field>
                <Field
                  tone="night"
                  as="textarea"
                  label="Message"
                  id="message"
                  name="message"
                  placeholder="Tell us about your project..."
                  rows={4}
                />

                <Action type="submit" tone="night" disabled={submitting} arrow={!submitting} className="w-full">
                  {submitting ? (
                    <>
                      <span
                        className="h-4 w-4 animate-spin rounded-full border-2 border-night/25 border-t-night"
                        aria-hidden="true"
                      />
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </Action>
              </form>
            )}
          </div>
        </div>
      </Container>
    </NightBand>
  );
}
