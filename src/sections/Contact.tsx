import { useCallback, useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { Turnstile, type TurnstileHandle } from '../components/giveaway/Turnstile';
import { Action } from '../components/ui/Action';
import { Container } from '../components/ui/Container';
import { Field } from '../components/ui/Field';
import { IconTile } from '../components/ui/IconTile';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Eyebrow, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { mutedTones } from '../components/ui/system';
import { COMPANY_SIZES, CONTACT_TURNSTILE_ACTION, MESSAGE_LIMIT } from '../config/contact';
import { TURNSTILE_SITE_KEY } from '../config/giveaway';
import { siteConfig } from '../config/site';
import {
  ENQUIRY_FIELDS,
  MIN_FILL_MS,
  checkEnquiry,
  checkField,
  emptyEnquiry,
  enquiryPayload,
  fetchStartToken,
  sendNotice,
  submitEnquiry,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryValues,
  type SubmitResult,
} from '../lib/contact';
import { captureTracking } from '../lib/giveaway';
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

const fieldId = (field: EnquiryField) => `contact-${field}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const headingId = useId();
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [values, setValues] = useState<EnquiryValues>(emptyEnquiry);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  // After the first send, fields re-check as they change so a fixed error clears at once.
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  // The person check and the "form opened" token start once the form is near the screen (or
  // in use), so a visit that never reaches it never loads Turnstile.
  const [armed, setArmed] = useState(false);

  const formColumn = useRef<HTMLDivElement>(null);
  const start = useRef<{ token: string; receivedAt: number } | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const turnstileToken = useRef('');
  const formErrorRef = useRef<HTMLParagraphElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  // Enquiries already emailed as "not saved", so a retry while the CRM is down doesn't repeat it.
  const unsavedNotices = useRef(new Set<string>());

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

  useEffect(() => {
    const el = formColumn.current;
    if (armed || !el) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setArmed(true), {
      rootMargin: '600px 0px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [armed]);

  useEffect(() => {
    if (!armed) return;
    const controller = new AbortController();
    fetchStartToken(controller.signal).then((token) => {
      if (token) start.current = { token, receivedAt: Date.now() };
    });
    return () => controller.abort();
  }, [armed]);

  // The thank-you replaces the form: move focus to it so it's read out.
  useEffect(() => {
    if (submitted) sentRef.current?.focus();
  }, [submitted]);

  /** A polite message for screen readers; cleared first so a repeat is read out again. */
  const announce = useCallback((message: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const update = (field: keyof EnquiryValues) => (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const next = { ...values, [field]: e.currentTarget.value };
    setValues(next);
    if (attempted && field !== 'company_site') setErrors((prev) => ({ ...prev, [field]: checkField(field, next) }));
  };

  const focusFirstError = (found: EnquiryErrors) => {
    const first = ENQUIRY_FIELDS.find((field) => found[field]);
    if (first) requestAnimationFrame(() => document.getElementById(fieldId(first))?.focus());
  };

  const showFormError = (message: string) => {
    setFormError(message);
    requestAnimationFrame(() => formErrorRef.current?.focus());
  };

  /** A start token at least 3 seconds old, fetching one now if the first didn't arrive. */
  const readyStartToken = async (fresh = false): Promise<string | null> => {
    if (fresh || !start.current) {
      const token = await fetchStartToken();
      if (!token) return null;
      start.current = { token, receivedAt: Date.now() };
    }
    const age = Date.now() - start.current.receivedAt;
    if (age < MIN_FILL_MS + 250) await wait(MIN_FILL_MS + 250 - age);
    return start.current.token;
  };

  /** The Turnstile token, giving a check that's still running up to 10 seconds to finish. */
  const readyTurnstileToken = async () => {
    for (let waited = 0; !turnstileToken.current && waited < 10_000; waited += 200) await wait(200);
    return turnstileToken.current;
  };

  /** Twenty didn't take it: email the enquiry to Hargrave anyway (once), so it isn't lost. */
  const noticeUnsaved = (sent: EnquiryValues) => {
    const key = JSON.stringify(ENQUIRY_FIELDS.map((field) => sent[field].trim()));
    if (unsavedNotices.current.has(key)) return;
    unsavedNotices.current.add(key);
    sendNotice(sent, null);
  };

  const genericError = `That didn't go through. Please try again in a minute, or email us at ${siteConfig.email}.`;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    setArmed(true);
    setAttempted(true);
    setFormError(null);
    const found = checkEnquiry(values);
    setErrors(found);
    const count = Object.keys(found).length;
    if (count > 0) {
      announce(count === 1 ? 'One field needs attention.' : `${count} fields need attention.`);
      focusFirstError(found);
      return;
    }

    setSending(true);
    try {
      const token = await readyTurnstileToken();
      if (!token) {
        showFormError(
          `We couldn't confirm you're a person yet. Complete the check above the button and try again, or email us at ${siteConfig.email}.`
        );
        return;
      }

      const send = (started: string) =>
        submitEnquiry(enquiryPayload(values, { tracking: captureTracking(), started, turnstileToken: token }));
      let started = await readyStartToken();
      let result: SubmitResult = started ? await send(started) : { kind: 'failed' };
      if (result.kind === 'reload') {
        // The timestamp token was refused before Turnstile was checked, so the same person
        // check can go again with a fresh token.
        started = await readyStartToken(true);
        result = started ? await send(started) : { kind: 'failed' };
      }

      switch (result.kind) {
        case 'ok':
          // Only an enquiry Twenty saved carries an id; the email is Hargrave's notice of it.
          if (result.enquiryId) sendNotice(values, { enquiryId: result.enquiryId });
          setSubmitted(true);
          return;
        case 'fields':
          setErrors(result.errors);
          announce('Some details need another look.');
          focusFirstError(result.errors);
          break;
        case 'reload':
          showFormError('Please reload the page and try again.');
          break;
        case 'refused':
          showFormError(result.message ?? genericError);
          break;
        case 'failed':
          noticeUnsaved(values);
          showFormError(genericError);
          break;
      }
      // Every token Turnstile hands out is single use: get a fresh one for the next try.
      turnstile.current?.reset();
    } finally {
      setSending(false);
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
          <div ref={formColumn} className="contact-anim">
            {submitted ? (
              <div
                ref={sentRef}
                tabIndex={-1}
                role="status"
                className="flex h-full flex-col items-start justify-center py-16 outline-none animate-[fadeIn_500ms_var(--ease-out)_both]"
              >
                <IconTile path={ICONS.check} tone="night" className="text-emerald-300" />
                <Subheading tone="night" className="mt-5">Message Sent</Subheading>
                <Body tone="night" className="mt-2">We'll be in touch within 24 hours.</Body>
              </div>
            ) : (
              <form onSubmit={handleSubmit} onFocus={() => setArmed(true)} noValidate className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Field
                    tone="night"
                    label="First Name"
                    id={fieldId('first_name')}
                    name="first_name"
                    placeholder="John"
                    autoComplete="given-name"
                    maxLength={80}
                    required
                    value={values.first_name}
                    onChange={update('first_name')}
                    error={errors.first_name}
                  />
                  <Field
                    tone="night"
                    label="Last Name"
                    id={fieldId('last_name')}
                    name="last_name"
                    placeholder="Smith"
                    autoComplete="family-name"
                    maxLength={80}
                    value={values.last_name}
                    onChange={update('last_name')}
                    error={errors.last_name}
                  />
                </div>
                <Field
                  tone="night"
                  label="Work Email"
                  id={fieldId('email')}
                  name="email"
                  type="email"
                  placeholder="john.smith@company.com"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={values.email}
                  onChange={update('email')}
                  error={errors.email}
                />
                <Field
                  tone="night"
                  as="select"
                  label="Company Size"
                  id={fieldId('company_size')}
                  name="company_size"
                  value={values.company_size}
                  onChange={update('company_size')}
                  error={errors.company_size}
                  // "Select..." reads as a placeholder (white/55) until a size is picked.
                  controlClassName="has-[option:checked:disabled]:text-white/55 [&_option]:bg-zinc-900 [&_option]:text-white"
                >
                  <option value="" disabled>Select...</option>
                  {COMPANY_SIZES.map((size) => (
                    <option key={size}>{size}</option>
                  ))}
                </Field>
                <Field
                  tone="night"
                  as="textarea"
                  label="Message"
                  id={fieldId('message')}
                  name="message"
                  placeholder="Tell us about your project..."
                  rows={4}
                  maxLength={MESSAGE_LIMIT}
                  value={values.message}
                  onChange={update('message')}
                  error={errors.message}
                />

                {/* Hidden from people (and from autofill): only a bot fills this in. */}
                <div hidden>
                  <label htmlFor="contact-company_site">Leave this empty</label>
                  <input
                    id="contact-company_site"
                    name="company_site"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.company_site}
                    onChange={update('company_site')}
                  />
                </div>

                {armed && TURNSTILE_SITE_KEY && (
                  <Turnstile
                    ref={turnstile}
                    siteKey={TURNSTILE_SITE_KEY}
                    action={CONTACT_TURNSTILE_ACTION}
                    onToken={(token) => (turnstileToken.current = token)}
                    className="min-h-[65px]"
                  />
                )}

                {formError && (
                  <p
                    ref={formErrorRef}
                    tabIndex={-1}
                    role="alert"
                    className="rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-sm text-white/85 outline-none"
                  >
                    {formError}
                  </p>
                )}

                <Action type="submit" tone="night" disabled={sending} arrow={!sending} className="w-full">
                  {sending ? (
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

                <p role="status" aria-live="polite" className="sr-only">
                  {announcement}
                </p>
              </form>
            )}
          </div>
        </div>
      </Container>
    </NightBand>
  );
}
