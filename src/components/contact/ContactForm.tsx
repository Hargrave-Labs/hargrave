import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Turnstile, type TurnstileHandle } from '../giveaway/Turnstile';
import { loadTurnstile } from '../giveaway/loadTurnstile';
import { ChoiceGroup, EnterHint, ReviewList, StepActions, StepHeader, StepPanel } from '../forms/Steps';
import { questionClass, resumeStep, stepOf, useDraftMirror, useSavedDraft, useStepFlow } from '../forms/stepFlow';
import { Action } from '../ui/Action';
import { Field } from '../ui/Field';
import { COMPANY_SIZES, CONTACT_TURNSTILE_ACTION, MESSAGE_LIMIT } from '../../config/contact';
import { TURNSTILE_SITE_KEY } from '../../config/giveaway';
import { siteConfig } from '../../config/site';
import {
  ENQUIRY_FIELDS,
  MIN_FILL_MS,
  PREFILL_ENQUIRY_EVENT,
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
  type PrefillEnquiryDetail,
  type SubmitResult,
} from '../../lib/contact';
import type { DraftSpec } from '../../lib/draft';
import { captureTracking } from '../../lib/giveaway';
import { cn } from '../../lib/utils';

const fieldId = (field: EnquiryField) => `contact-${field}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** One question a step, then the answers to check with the send button. */
const STEPS = [
  { key: 'name', fields: ['first_name', 'last_name'] },
  { key: 'email', fields: ['email'] },
  { key: 'size', fields: ['company_size'] },
  { key: 'message', fields: ['message'] },
  { key: 'send', fields: [] },
] as const satisfies readonly { key: string; fields: readonly EnquiryField[] }[];

/** Steps that may be left empty: their button reads "Skip" until there's an answer. */
const OPTIONAL: Partial<Record<(typeof STEPS)[number]['key'], EnquiryField>> = {
  size: 'company_size',
  message: 'message',
};

/** The answers kept in this tab until they're sent (never the honeypot or a token). */
const DRAFT: DraftSpec<EnquiryValues> = { key: 'hl-contact-draft', fields: ENQUIRY_FIELDS, empty: emptyEnquiry };

/** A short first name to greet them by in the next question, or nothing. */
function greeting(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return first.length > 0 && first.length <= 20 ? first : '';
}

/**
 * The contact form, one question at a time on the Contact band. Each step checks its own
 * answers before moving on; the last shows every answer with a Change button, the person
 * check and Send. It posts to the hargrave-forms Worker, which writes the enquiry into Twenty
 * and answers with its id: only then does onSent run. The email to Hargrave is a notice.
 * The answers and the step are kept for the tab (sessionStorage) until then, so a reload
 * picks up where it left off; PREFILL_ENQUIRY_EVENT can suggest a message.
 */
export function ContactForm({ onSent }: { onSent: () => void }) {
  const saved = useSavedDraft(DRAFT);
  const flow = useStepFlow(
    STEPS.length,
    saved ? resumeStep(STEPS, saved.step, (field) => Boolean(checkField(field, saved.values))) : 0
  );
  const step = STEPS[flow.index];
  const [values, setValues] = useState<EnquiryValues>(() => saved?.values ?? emptyEnquiry);
  const clearSaved = useDraftMirror(DRAFT, values, flow.index);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  // After a step's first try, its fields re-check as they change so a fixed error clears at once.
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  // The "form opened" token and Turnstile's script start once the form is near the screen (or
  // in use), so a visit that never reaches it never loads them.
  const [armed, setArmed] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const start = useRef<{ token: string; receivedAt: number } | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const turnstileToken = useRef('');
  const formErrorRef = useRef<HTMLParagraphElement>(null);
  const pickTimer = useRef<number | undefined>(undefined);
  // Enquiries already emailed as "not saved", so a retry while the CRM is down doesn't repeat it.
  const unsavedNotices = useRef(new Set<string>());

  useEffect(() => {
    const el = formRef.current;
    if (armed || !el) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setArmed(true), {
      rootMargin: '600px 0px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [armed]);

  useEffect(() => {
    if (!armed) return;
    if (TURNSTILE_SITE_KEY) loadTurnstile().catch(() => undefined);
    const controller = new AbortController();
    fetchStartToken(controller.signal).then((token) => {
      if (token) start.current = { token, receivedAt: Date.now() };
    });
    return () => controller.abort();
  }, [armed]);

  // A pending move after a pick is dropped once the step changes some other way (Back).
  useEffect(() => () => window.clearTimeout(pickTimer.current), [flow.index]);

  // A link elsewhere on the page ("Book a 15-min intro") can suggest a message. It fills the
  // message only while it's empty, never over what the visitor wrote, and skips no steps.
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const message = (e as CustomEvent<Partial<PrefillEnquiryDetail> | null>).detail?.message;
      if (typeof message !== 'string' || message.trim() === '') return;
      setValues((prev) => (prev.message.trim() === '' ? { ...prev, message: message.slice(0, MESSAGE_LIMIT) } : prev));
    };
    window.addEventListener(PREFILL_ENQUIRY_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_ENQUIRY_EVENT, onPrefill);
  }, []);

  /** A polite message for screen readers; cleared first so a repeat is read out again. */
  const announce = useCallback((message: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const setField = (field: keyof EnquiryValues, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (attempted && field !== 'company_site') setErrors((prev) => ({ ...prev, [field]: checkField(field, next) }));
  };

  const update = (field: keyof EnquiryValues) => (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setField(field, e.currentTarget.value);

  const showFormError = (message: string) => {
    setFormError(message);
    requestAnimationFrame(() => formErrorRef.current?.focus());
  };

  /** Opens the step with the first error and puts focus on its field. */
  const openFirstError = (found: EnquiryErrors) => {
    const first = ENQUIRY_FIELDS.find((field) => found[field]);
    if (first) flow.goTo(stepOf(STEPS, first), { focusId: fieldId(first) });
  };

  /**
   * A start token at least 3 seconds old, fetching one now if the first didn't arrive (asking
   * again quietly a couple of times before giving up).
   */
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

  // Every failure keeps the answers: the visitor only has to press the button again.
  const genericError = `That didn’t go through, but your answers are kept. Press “Send message” again in a moment, or email us at ${siteConfig.email}.`;

  /** Enter or the button on a question: check this step's answers, then move on. */
  const nextStep = () => {
    window.clearTimeout(pickTimer.current);
    const found: EnquiryErrors = {};
    for (const field of step.fields) {
      const message = checkField(field, values);
      if (message) found[field] = message;
    }
    const failing = step.fields.filter((field) => found[field]);
    setErrors((prev) => {
      const next = { ...prev };
      for (const field of step.fields) next[field] = found[field];
      return next;
    });
    if (failing.length > 0) {
      setAttempted(true);
      announce(failing.length === 1 ? 'One field needs attention.' : `${failing.length} fields need attention.`);
      requestAnimationFrame(() => document.getElementById(fieldId(failing[0]))?.focus());
      return;
    }
    flow.advance();
  };

  /** A size picked with a click, a tap or its letter: show the tick a moment, then move on. */
  const pickSize = (size: string) => {
    setField('company_size', size);
    window.clearTimeout(pickTimer.current);
    pickTimer.current = window.setTimeout(() => flow.advance(), 320);
  };

  const send = async () => {
    setAttempted(true);
    setFormError(null);
    const found = checkEnquiry(values);
    setErrors(found);
    const count = Object.keys(found).length;
    if (count > 0) {
      announce(count === 1 ? 'One field needs attention.' : `${count} fields need attention.`);
      openFirstError(found);
      return;
    }

    setSending(true);
    try {
      const token = await readyTurnstileToken();
      if (!token) {
        showFormError(
          `We couldn’t confirm you’re a person yet. Complete the check above the button if one shows, then press “Send message” again, or email us at ${siteConfig.email}.`
        );
        return;
      }

      const post = (started: string) =>
        submitEnquiry(enquiryPayload(values, { tracking: captureTracking(), started, turnstileToken: token }));
      let started = await readyStartToken();
      let result: SubmitResult = started ? await post(started) : { kind: 'failed' };
      if (result.kind === 'reload') {
        // The timestamp token was refused before Turnstile was checked, so the same person
        // check can go again with a fresh token.
        started = await readyStartToken(true);
        result = started ? await post(started) : { kind: 'failed' };
      }

      switch (result.kind) {
        case 'ok':
          // Only an enquiry Twenty saved carries an id; the email is Hargrave's notice of it.
          if (result.enquiryId) sendNotice(values, { enquiryId: result.enquiryId });
          clearSaved();
          onSent();
          return;
        case 'fields':
          setErrors(result.errors);
          announce('Some details need another look.');
          openFirstError(result.errors);
          break;
        case 'reload':
          // Refused twice, fresh token and all: the next press starts with another new one.
          start.current = null;
          showFormError(genericError);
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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || flow.settling()) return;
    setArmed(true);
    if (flow.isLast) void send();
    else nextStep();
  };

  const optionalField = OPTIONAL[step.key as keyof typeof OPTIONAL];
  const nextLabel = flow.editing
    ? 'Save answer'
    : optionalField && values[optionalField].trim() === ''
      ? 'Skip'
      : 'Next';
  const name = greeting(values.first_name);
  const fullName = [values.first_name.trim(), values.last_name.trim()].filter(Boolean).join(' ');

  let question: ReactNode;
  switch (step.key) {
    case 'name':
      question = (
        <fieldset>
          <legend className={questionClass}>What’s your name?</legend>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              tone="night"
              label="First name"
              id={fieldId('first_name')}
              name="first_name"
              autoComplete="given-name"
              maxLength={80}
              required
              value={values.first_name}
              onChange={update('first_name')}
              error={errors.first_name}
              data-step-focus=""
            />
            <Field
              tone="night"
              label="Last name"
              hint="Optional"
              id={fieldId('last_name')}
              name="last_name"
              autoComplete="family-name"
              maxLength={80}
              value={values.last_name}
              onChange={update('last_name')}
              error={errors.last_name}
            />
          </div>
        </fieldset>
      );
      break;
    case 'email':
      question = (
        <Field
          tone="night"
          label={name ? `Thanks, ${name}. What’s the best email for you?` : 'What’s the best email for you?'}
          labelClassName={questionClass}
          id={fieldId('email')}
          name="email"
          type="email"
          inputMode="email"
          placeholder="e.g. name@company.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required
          value={values.email}
          onChange={update('email')}
          error={errors.email}
          valid={!checkField('email', values)}
          data-step-focus=""
        />
      );
      break;
    case 'size':
      question = (
        <ChoiceGroup
          name={fieldId('company_size')}
          legend="How big is your company?"
          options={COMPANY_SIZES}
          value={values.company_size}
          onChange={(size) => setField('company_size', size)}
          onPick={pickSize}
          hint="Optional. Pick one, or skip this question."
          error={errors.company_size}
        />
      );
      break;
    case 'message':
      question = (
        <Field
          tone="night"
          as="textarea"
          label="Tell us about your project."
          labelClassName={questionClass}
          id={fieldId('message')}
          name="message"
          placeholder="What you’re building, what’s in the way, when you’d like to start…"
          rows={5}
          maxLength={MESSAGE_LIMIT}
          hint="Optional. A few lines is plenty."
          value={values.message}
          onChange={update('message')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          error={errors.message}
          data-step-focus=""
        />
      );
      break;
    case 'send':
      question = (
        <div>
          <h3 tabIndex={-1} data-step-focus="" className={cn(questionClass, 'outline-none')}>
            Ready to send?
          </h3>
          <ReviewList
            onChange={(i) => flow.goTo(i, { editing: true })}
            items={[
              { label: 'Name', value: fullName, step: 0 },
              { label: 'Email', value: values.email.trim(), step: 1 },
              { label: 'Company size', value: values.company_size, step: 2 },
              { label: 'Message', value: values.message.trim(), step: 3, clamp: true },
            ]}
          />
          {TURNSTILE_SITE_KEY && (
            <Turnstile
              ref={turnstile}
              siteKey={TURNSTILE_SITE_KEY}
              action={CONTACT_TURNSTILE_ACTION}
              onToken={(token) => (turnstileToken.current = token)}
              className="mt-6 empty:hidden"
            />
          )}
        </div>
      );
      break;
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} onFocus={() => setArmed(true)} noValidate aria-label="Contact form">
      <StepHeader flow={flow} />

      <StepPanel flow={flow} stepKey={step.key}>
        {question}

        {flow.isLast && formError && (
          <p
            ref={formErrorRef}
            tabIndex={-1}
            role="alert"
            className="mt-6 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-sm text-white/85 outline-none"
          >
            {formError}
          </p>
        )}

        <StepActions hint={!flow.isLast && <EnterHint withModifier={step.key === 'message'} />}>
          {flow.isLast ? (
            <Action type="submit" tone="night" disabled={sending} arrow={!sending} className="w-full sm:w-auto">
              {sending ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-night/25 border-t-night"
                    aria-hidden="true"
                  />
                  Sending…
                </>
              ) : (
                'Send message'
              )}
            </Action>
          ) : (
            <Action type="submit" tone="night" className="w-full sm:w-auto">
              {nextLabel}
            </Action>
          )}
        </StepActions>
      </StepPanel>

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

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </form>
  );
}
