import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode, type Ref } from 'react';
import { EnterHint, ReviewList, StepActions, StepHeader, StepPanel } from '../forms/Steps';
import { questionClass, resumeStep, stepOf, useDraftMirror, useSavedDraft, useStepFlow } from '../forms/stepFlow';
import { Action } from '../ui/Action';
import { CheckboxField, Field } from '../ui/Field';
import { TextLink } from '../ui/TextLink';
import { siteConfig } from '../../config/site';
import {
  ANSWER_WORD_LIMIT,
  GIVEAWAY_CONSENT_TEXT,
  TURNSTILE_SITE_KEY,
  giveawayClosed,
} from '../../config/giveaway';
import {
  ENTRY_FIELDS,
  MIN_FILL_MS,
  captureTracking,
  checkEntry,
  checkField,
  countWords,
  emptyEntry,
  entryPayload,
  fetchStartToken,
  newDraftId,
  normaliseMobile,
  normaliseWebsite,
  submitEntry,
  type EntryErrors,
  type EntryField,
  type EntryValues,
} from '../../lib/giveaway';
import type { DraftSpec } from '../../lib/draft';
import { cn } from '../../lib/utils';
import { Turnstile, type TurnstileHandle } from './Turnstile';
import { loadTurnstile } from './loadTurnstile';
import { usePartialSaves } from './usePartialSaves';

const fieldId = (field: EntryField) => `giveaway-${field}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One question a step, then the answers to check, the two boxes and the send button. The email
 * comes before the (optional) mobile: from the first valid one, the answers are saved as they go.
 */
const STEPS = [
  { key: 'business', fields: ['business_name'] },
  { key: 'name', fields: ['contact_name'] },
  { key: 'email', fields: ['email'] },
  { key: 'mobile', fields: ['mobile'] },
  { key: 'link', fields: ['link'] },
  { key: 'answer', fields: ['entry_answer'] },
  { key: 'send', fields: ['terms_accepted', 'marketing_consent'] },
] as const satisfies readonly { key: string; fields: readonly EntryField[] }[];

/** Steps that may be left empty: their button reads "Skip" until there's an answer. */
const OPTIONAL: Partial<Record<(typeof STEPS)[number]['key'], 'mobile' | 'link' | 'entry_answer'>> = {
  mobile: 'mobile',
  link: 'link',
  answer: 'entry_answer',
};

/**
 * The answers kept in this tab until they're sent: what was typed and the draft id, never the
 * two boxes (ticked fresh each time), the honeypot or a token.
 */
const DRAFT: DraftSpec<EntryValues> = {
  key: 'hl-giveaway-draft',
  fields: ['business_name', 'contact_name', 'email', 'mobile', 'link', 'entry_answer'],
  empty: emptyEntry,
};

/** A start token and when this page received it, so a send never beats the 3-second floor. */
interface StartToken {
  token: string;
  receivedAt: number;
}

/** A short first name to greet them by in the next question, or nothing. */
function greeting(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return first.length > 0 && first.length <= 20 ? first : '';
}

/** "0412345678" as people write it: "0412 345 678". */
function formatMobile(value: string) {
  const digits = normaliseMobile(value);
  return digits ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}` : value.trim();
}

interface EntryFormProps {
  /**
   * Called when the endpoint (or the clock) says entries have closed. takeFocus is true when
   * the visitor was sending, so the notice that replaces the form is read out.
   */
  onClosed: (takeFocus: boolean) => void;
  /** Called with the address after a successful entry, for the confirmation message. */
  onEntered: (email: string) => void;
  /** The business name, when the page holds it (the hero asks for it first). */
  businessName?: string;
  onBusinessNameChange?: (name: string) => void;
  ref?: Ref<EntryFormHandle>;
}

export interface EntryFormHandle {
  /**
   * "Enter free": puts focus on the question showing (the business name, unless a kept draft
   * is further on) without scrolling, so a phone opens its keyboard. Call it in the tap itself.
   */
  begin: () => void;
}

/**
 * The entry form, one question at a time on the night band. Each step checks its own answer
 * (the endpoint checks everything again); the last shows every answer with a Change button,
 * the terms and marketing boxes, the person check and the send button. It carries the ad tags
 * and the Turnstile token and posts JSON to /api/giveaway-entry on the hargrave-forms Worker.
 * The answers and the step are kept for the tab (sessionStorage) until the entry is in, so a
 * reload picks up where it left off. From the first valid email or mobile, the answers are also
 * saved to the Worker as they go (usePartialSaves), under a random draft id that the entry
 * carries too, so the Worker completes that record.
 */
export function EntryForm({ onClosed, onEntered, businessName, onBusinessNameChange, ref }: EntryFormProps) {
  const saved = useSavedDraft(DRAFT);
  const flow = useStepFlow(
    STEPS.length,
    saved ? resumeStep(STEPS, saved.step, (field) => Boolean(checkField(field, saved.values))) : 0
  );
  const step = STEPS[flow.index];
  const [ownValues, setValues] = useState<EntryValues>(() => saved?.values ?? emptyEntry);
  // The page owns the business name when it passes one, so the hero and the form share it.
  const values = businessName === undefined ? ownValues : { ...ownValues, business_name: businessName };
  const [draftId] = useState(() => saved?.id ?? newDraftId());
  const clearSaved = useDraftMirror(DRAFT, values, flow.index, draftId);
  const formEl = useRef<HTMLFormElement>(null);

  // A restored business name goes back to the page (once), so the hero and its picture show it.
  const restoredName = useRef(saved?.values.business_name ?? '');
  useEffect(() => {
    const name = restoredName.current;
    restoredName.current = '';
    if (name && businessName === '') onBusinessNameChange?.(name);
  }, [businessName, onBusinessNameChange]);
  const [errors, setErrors] = useState<EntryErrors>({});
  // After a step's first try, its fields re-check as they change so a fixed error clears at once.
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const start = useRef<StartToken | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const turnstileToken = useRef('');
  const formErrorRef = useRef<HTMLParagraphElement>(null);

  // The furthest step reached (counted from 1), for the partial saves and the Worker's logs.
  const furthest = useRef(flow.index + 1);
  furthest.current = Math.max(furthest.current, flow.index + 1);
  const partials = usePartialSaves({
    draftId,
    startToken: () => start.current?.token ?? null,
    refreshToken: async () => {
      const reply = await fetchStartToken();
      if (reply.kind !== 'open') return null;
      start.current = { token: reply.token, receivedAt: Date.now() };
      return reply.token;
    },
  });
  const { track, stop: stopPartials } = partials;
  useEffect(() => {
    track(values, flow.index + 1, furthest.current);
  });

  // The "form opened" timestamp, fetched as the page loads. The endpoint also says whether
  // entries are still open, so a closed campaign swaps the form out straight away. Turnstile's
  // script starts loading too; the widget itself shows on the last step.
  useEffect(() => {
    if (TURNSTILE_SITE_KEY) loadTurnstile().catch(() => undefined);
    const controller = new AbortController();
    fetchStartToken(controller.signal).then((reply) => {
      if (reply.kind === 'open') start.current = { token: reply.token, receivedAt: Date.now() };
      else if (reply.kind === 'closed') {
        clearSaved();
        stopPartials();
        onClosed(false);
      }
    });
    return () => controller.abort();
  }, [onClosed, clearSaved, stopPartials]);

  /** A polite message for screen readers; cleared first so a repeat is read out again. */
  const announce = useCallback((message: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const words = countWords(values.entry_answer);
  const overLimit = words > ANSWER_WORD_LIMIT;

  // Say so (politely) when the answer crosses the limit, and again when it's back within it;
  // the counter itself stays quiet, so it isn't read out at every word.
  const wasOver = useRef(overLimit);
  useEffect(() => {
    if (overLimit && !wasOver.current) announce(`Your answer is over ${ANSWER_WORD_LIMIT} words.`);
    else if (!overLimit && wasOver.current) announce(`Your answer is within ${ANSWER_WORD_LIMIT} words again.`);
    wasOver.current = overLimit;
  }, [overLimit, announce]);

  const update = (field: keyof EntryValues) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const value = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;
    const next = { ...values, [field]: value };
    setValues(next);
    if (field === 'business_name') onBusinessNameChange?.(String(value));
    if (attempted && field !== 'company_site') {
      setErrors((prev) => ({ ...prev, [field]: checkField(field, next) }));
    }
  };

  // The answer's limit shows as you type, not only after a try.
  const errorFor = (field: EntryField) =>
    field === 'entry_answer' && overLimit ? checkField('entry_answer', values) : errors[field];

  const showFormError = (message: string) => {
    setFormError(message);
    requestAnimationFrame(() => formErrorRef.current?.focus());
  };

  /** Opens the step with the first error and puts focus on its field. */
  const openFirstError = (found: EntryErrors) => {
    const first = ENTRY_FIELDS.find((field) => found[field]);
    if (first) flow.goTo(stepOf(STEPS, first), { focusId: fieldId(first) });
  };

  /**
   * A start token at least 3 seconds old, fetching one now if the page load's didn't arrive
   * (asking again quietly a couple of times before giving up).
   */
  const readyStartToken = async (fresh = false): Promise<string | 'closed' | null> => {
    if (fresh || !start.current) {
      const reply = await fetchStartToken();
      if (reply.kind !== 'open') return reply.kind === 'closed' ? 'closed' : null;
      start.current = { token: reply.token, receivedAt: Date.now() };
    }
    // Checked again after each wait: the token the entry carries must itself be old enough.
    for (;;) {
      const current: StartToken | null = start.current;
      if (!current) return null;
      const age = Date.now() - current.receivedAt;
      if (age >= MIN_FILL_MS + 250) return current.token;
      await wait(MIN_FILL_MS + 250 - age);
    }
  };

  /** The Turnstile token, giving a check that's still running up to 10 seconds to finish. */
  const readyTurnstileToken = async () => {
    for (let waited = 0; !turnstileToken.current && waited < 10_000; waited += 200) await wait(200);
    return turnstileToken.current;
  };

  // Every failure keeps the answers: the visitor only has to press the button again.
  const genericError = `That didn’t go through, but your answers are kept. Press “Enter the giveaway” again in a moment, or email us at ${siteConfig.email}.`;

  useImperativeHandle(ref, () => ({
    begin: () => {
      formEl.current?.querySelector<HTMLElement>('[data-step-focus]')?.focus({ preventScroll: true });
    },
  }));

  /** Enter or the button on a question: check this step's answer, then move on. */
  const nextStep = () => {
    const found: EntryErrors = {};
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
      announce('This answer needs another look.');
      requestAnimationFrame(() => document.getElementById(fieldId(failing[0]))?.focus());
      return;
    }
    const to = flow.editing ? flow.total - 1 : flow.index + 1;
    furthest.current = Math.max(furthest.current, to + 1);
    flow.advance();
    partials.save(values, to + 1, furthest.current);
  };

  const send = async () => {
    if (giveawayClosed()) {
      onClosed(true);
      return;
    }

    setAttempted(true);
    setFormError(null);
    const found = checkEntry(values);
    setErrors(found);
    const count = Object.keys(found).length;
    if (count > 0) {
      announce(count === 1 ? 'One field needs attention.' : `${count} fields need attention.`);
      openFirstError(found);
      return;
    }

    setSending(true);
    let finished = false;
    try {
      // A save already on its way lands first, so the entry completes its record.
      await partials.settle();
      const token = await readyTurnstileToken();
      if (!token) {
        showFormError(
          'We couldn’t confirm you’re a person yet. Complete the check above the button if one shows, then press “Enter the giveaway” again.'
        );
        return;
      }
      let started = await readyStartToken();
      if (started === 'closed') {
        finished = true;
        partials.stop();
        clearSaved();
        onClosed(true);
        return;
      }
      if (!started) {
        showFormError(genericError);
        return;
      }

      const post = (startedToken: string) =>
        submitEntry(
          entryPayload(values, {
            tracking: captureTracking(),
            started: startedToken,
            turnstileToken: token,
            engagement: partials.engagement(furthest.current),
          })
        );

      let result = await post(started);
      if (result.kind === 'reload') {
        // The timestamp token was refused before Turnstile was checked, so the same person
        // check can go again with a fresh token.
        started = await readyStartToken(true);
        if (started === 'closed') result = { kind: 'closed' };
        else result = started ? await post(started) : { kind: 'error' };
      }

      switch (result.kind) {
        case 'ok':
          finished = true;
          partials.stop();
          clearSaved();
          onEntered(values.email.trim().toLowerCase());
          return;
        case 'closed':
          finished = true;
          partials.stop();
          clearSaved();
          onClosed(true);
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
        case 'error':
          showFormError(result.message ?? genericError);
          break;
      }
      // Every token Turnstile hands out is single use: get a fresh one for the next try.
      turnstile.current?.reset();
    } finally {
      if (!finished) partials.resume();
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || flow.settling()) return;
    if (flow.isLast) void send();
    else nextStep();
  };

  const optionalField = OPTIONAL[step.key as keyof typeof OPTIONAL];
  const nextLabel = flow.editing
    ? 'Save answer'
    : optionalField && values[optionalField].trim() === ''
      ? 'Skip'
      : 'Next';
  const name = greeting(values.contact_name);
  const website = normaliseWebsite(values.link);

  let question: ReactNode;
  switch (step.key) {
    case 'business':
      question = (
        <Field
          tone="night"
          label="What’s your business called?"
          labelClassName={questionClass}
          id={fieldId('business_name')}
          name="business_name"
          autoComplete="organization"
          maxLength={120}
          required
          value={values.business_name}
          onChange={update('business_name')}
          error={errorFor('business_name')}
          data-step-focus=""
        />
      );
      break;
    case 'name':
      question = (
        <Field
          tone="night"
          label="And what’s your name?"
          labelClassName={questionClass}
          id={fieldId('contact_name')}
          name="contact_name"
          autoComplete="name"
          maxLength={80}
          required
          value={values.contact_name}
          onChange={update('contact_name')}
          error={errorFor('contact_name')}
          data-step-focus=""
        />
      );
      break;
    case 'email':
      question = (
        <Field
          tone="night"
          label={name ? `Thanks, ${name}. What’s your email address?` : 'What’s your email address?'}
          labelClassName={questionClass}
          id={fieldId('email')}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="e.g. name@yourbusiness.com.au"
          maxLength={254}
          required
          hint={
            <>
              We save your answers as you go so we can help you finish your entry. See our{' '}
              <TextLink inline tone="night" href="/privacy" target="_blank" rel="noopener">
                privacy policy<span className="sr-only"> (opens in a new tab)</span>
              </TextLink>
              .
            </>
          }
          value={values.email}
          onChange={update('email')}
          error={errorFor('email')}
          valid={!checkField('email', values)}
          data-step-focus=""
        />
      );
      break;
    case 'mobile':
      question = (
        <Field
          tone="night"
          label="And your mobile number?"
          labelClassName={questionClass}
          id={fieldId('mobile')}
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="e.g. 0412 345 678"
          hint="Optional. So we can call the winner."
          value={values.mobile}
          onChange={update('mobile')}
          error={errorFor('mobile')}
          valid={values.mobile.trim() !== '' && !checkField('mobile', values)}
          data-step-focus=""
        />
      );
      break;
    case 'link':
      question = (
        <Field
          tone="night"
          label="Where can we see your business online?"
          labelClassName={questionClass}
          id={fieldId('link')}
          name="link"
          type="url"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="e.g. yourbusiness.com.au"
          maxLength={200}
          hint="Your website or a social page. Skip this if you don’t have one."
          value={values.link}
          onChange={update('link')}
          error={errorFor('link')}
          valid={Boolean(website)}
          data-step-focus=""
        />
      );
      break;
    case 'answer':
      question = (
        <Field
          tone="night"
          as="textarea"
          label={`In ${ANSWER_WORD_LIMIT} words or fewer, why does your business need a new website?`}
          labelClassName={questionClass}
          id={fieldId('entry_answer')}
          name="entry_answer"
          rows={3}
          maxLength={400}
          value={values.entry_answer}
          onChange={update('entry_answer')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          hint={
            <span className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span>Optional, and it can lift your score.</span>
              <span className={cn('tabular-nums', overLimit && 'font-medium text-bone')}>
                {words} of {ANSWER_WORD_LIMIT} words
              </span>
            </span>
          }
          error={errorFor('entry_answer')}
          data-step-focus=""
        />
      );
      break;
    case 'send':
      question = (
        <div>
          <h3 tabIndex={-1} data-step-focus="" className={cn(questionClass, 'outline-none')}>
            Check your entry
          </h3>
          <ReviewList
            onChange={(i) => flow.goTo(i, { editing: true })}
            items={[
              { label: 'Business', value: values.business_name.trim(), step: 0 },
              { label: 'Name', value: values.contact_name.trim(), step: 1 },
              { label: 'Email', value: values.email.trim().toLowerCase(), step: 2 },
              { label: 'Mobile', value: formatMobile(values.mobile), step: 3 },
              { label: 'Website or social page', value: values.link.trim(), step: 4 },
              { label: 'Your answer', value: values.entry_answer.trim(), step: 5, clamp: true },
            ]}
          />

          <div className="mt-6 space-y-1">
            <CheckboxField
              tone="night"
              id={fieldId('terms_accepted')}
              name="terms_accepted"
              required
              checked={values.terms_accepted}
              onChange={update('terms_accepted')}
              error={errorFor('terms_accepted')}
              label={
                <>
                  I’ve read the{' '}
                  <TextLink inline tone="night" href="/giveaway/terms" target="_blank" rel="noopener">
                    giveaway terms<span className="sr-only"> (opens in a new tab)</span>
                  </TextLink>{' '}
                  and{' '}
                  <TextLink inline tone="night" href="/privacy" target="_blank" rel="noopener">
                    privacy policy<span className="sr-only"> (opens in a new tab)</span>
                  </TextLink>
                  .
                </>
              }
            />
            <CheckboxField
              tone="night"
              id={fieldId('marketing_consent')}
              name="marketing_consent"
              checked={values.marketing_consent}
              onChange={update('marketing_consent')}
              label={GIVEAWAY_CONSENT_TEXT}
            />
          </div>

          {TURNSTILE_SITE_KEY && (
            <Turnstile
              ref={turnstile}
              siteKey={TURNSTILE_SITE_KEY}
              onToken={(token) => (turnstileToken.current = token)}
              className="mt-6 empty:hidden"
            />
          )}
        </div>
      );
      break;
  }

  return (
    <form ref={formEl} onSubmit={handleSubmit} noValidate aria-label="Giveaway entry" aria-describedby="giveaway-form-note">
      <p id="giveaway-form-note" className="sr-only">
        One question at a time. Every question needs an answer unless it says it’s optional.
      </p>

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

        <StepActions hint={!flow.isLast && <EnterHint withModifier={step.key === 'answer'} />}>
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
                'Enter the giveaway'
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
        <label htmlFor="giveaway-company_site">Leave this empty</label>
        <input
          id="giveaway-company_site"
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
