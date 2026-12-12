import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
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
  submitEntry,
  type EntryErrors,
  type EntryField,
  type EntryValues,
} from '../../lib/giveaway';
import { cn } from '../../lib/utils';
import { Turnstile, type TurnstileHandle } from './Turnstile';

const fieldId = (field: EntryField) => `giveaway-${field}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A start token and when this page received it, so a send never beats the 3-second floor. */
interface StartToken {
  token: string;
  receivedAt: number;
}

interface EntryFormProps {
  /**
   * Called when the endpoint (or the clock) says entries have closed. takeFocus is true when
   * the visitor was sending, so the notice that replaces the form is read out.
   */
  onClosed: (takeFocus: boolean) => void;
  /** Called with the address after a successful entry, for the confirmation message. */
  onEntered: (email: string) => void;
}

/**
 * The entry form, on the night band. Checks each field in the browser (and again on the
 * server), carries the ad tags and the Turnstile token, and posts JSON to the CRM's
 * /api/giveaway-entry. Errors sit under each field; on a failed send, focus moves to the
 * first one so it's read out.
 */
export function EntryForm({ onClosed, onEntered }: EntryFormProps) {
  const [values, setValues] = useState<EntryValues>(emptyEntry);
  const [errors, setErrors] = useState<EntryErrors>({});
  // After the first send, fields re-check as they change so a fixed error clears at once.
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const start = useRef<StartToken | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const turnstileToken = useRef('');
  const formErrorRef = useRef<HTMLParagraphElement>(null);

  // The "form opened" timestamp, fetched as the page loads. The endpoint also says whether
  // entries are still open, so a closed campaign swaps the form out straight away.
  useEffect(() => {
    const controller = new AbortController();
    fetchStartToken(controller.signal).then((reply) => {
      if (reply.kind === 'open') start.current = { token: reply.token, receivedAt: Date.now() };
      else if (reply.kind === 'closed') onClosed(false);
    });
    return () => controller.abort();
  }, [onClosed]);

  /** A polite message for screen readers; cleared first so a repeat is read out again. */
  const announce = useCallback((message: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const words = countWords(values.entry_answer);
  const overLimit = words > ANSWER_WORD_LIMIT;

  // Say so once when the answer crosses the limit; the counter itself stays quiet.
  const wasOver = useRef(false);
  useEffect(() => {
    if (overLimit && !wasOver.current) announce(`Your answer is over ${ANSWER_WORD_LIMIT} words.`);
    wasOver.current = overLimit;
  }, [overLimit, announce]);

  const update = (field: keyof EntryValues) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const value = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;
    const next = { ...values, [field]: value };
    setValues(next);
    if (attempted && field !== 'company_site') {
      setErrors((prev) => ({ ...prev, [field]: checkField(field, next) }));
    }
  };

  // The answer's limit shows as you type, not only after a send.
  const errorFor = (field: EntryField) =>
    field === 'entry_answer' && overLimit ? checkField('entry_answer', values) : errors[field];

  const focusFirstError = (found: EntryErrors) => {
    const first = ENTRY_FIELDS.find((field) => found[field]);
    if (first) requestAnimationFrame(() => document.getElementById(fieldId(first))?.focus());
  };

  const showFormError = (message: string) => {
    setFormError(message);
    requestAnimationFrame(() => formErrorRef.current?.focus());
  };

  /** A start token at least 3 seconds old, fetching one now if the page load's didn't arrive. */
  const readyStartToken = async (fresh = false): Promise<string | 'closed' | null> => {
    if (fresh || !start.current) {
      const reply = await fetchStartToken();
      if (reply.kind !== 'open') return reply.kind === 'closed' ? 'closed' : null;
      start.current = { token: reply.token, receivedAt: Date.now() };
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

  const genericError = `That didn't go through. Please try again, or email us at ${siteConfig.email}.`;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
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
      focusFirstError(found);
      return;
    }

    setSending(true);
    try {
      const token = await readyTurnstileToken();
      if (!token) {
        showFormError("We couldn't confirm you're a person yet. Complete the check above the button, then try again.");
        return;
      }
      let started = await readyStartToken();
      if (started === 'closed') {
        onClosed(true);
        return;
      }
      if (!started) {
        showFormError(genericError);
        return;
      }

      const send = (startedToken: string) =>
        submitEntry(entryPayload(values, { tracking: captureTracking(), started: startedToken, turnstileToken: token }));

      let result = await send(started);
      if (result.kind === 'reload') {
        // The timestamp token was refused before Turnstile was checked, so the same person
        // check can go again with a fresh token.
        started = await readyStartToken(true);
        if (started === 'closed') result = { kind: 'closed' };
        else result = started ? await send(started) : { kind: 'error' };
      }

      switch (result.kind) {
        case 'ok':
          onEntered(values.email.trim().toLowerCase());
          return;
        case 'closed':
          onClosed(true);
          return;
        case 'fields':
          setErrors(result.errors);
          announce('Some details need another look.');
          focusFirstError(result.errors);
          break;
        case 'reload':
          showFormError('Please reload the page and try again.');
          break;
        case 'error':
          showFormError(result.message ?? genericError);
          break;
      }
      // Every token Turnstile hands out is single use: get a fresh one for the next try.
      turnstile.current?.reset();
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-describedby="giveaway-form-note" className="space-y-6">
      <p id="giveaway-form-note" className="sr-only">
        All fields are required unless marked optional.
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field
          tone="night"
          label="Business name"
          id={fieldId('business_name')}
          name="business_name"
          autoComplete="organization"
          maxLength={120}
          required
          value={values.business_name}
          onChange={update('business_name')}
          error={errorFor('business_name')}
        />
        <Field
          tone="night"
          label="Your name"
          id={fieldId('contact_name')}
          name="contact_name"
          autoComplete="name"
          maxLength={80}
          required
          value={values.contact_name}
          onChange={update('contact_name')}
          error={errorFor('contact_name')}
        />
        <Field
          tone="night"
          label="Mobile"
          id={fieldId('mobile')}
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={values.mobile}
          onChange={update('mobile')}
          error={errorFor('mobile')}
        />
        <Field
          tone="night"
          label="Email"
          id={fieldId('email')}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required
          value={values.email}
          onChange={update('email')}
          error={errorFor('email')}
        />
      </div>

      <Field
        tone="night"
        label="Your website or social page (if you have one)"
        id={fieldId('link')}
        name="link"
        type="url"
        inputMode="url"
        autoComplete="url"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="yourbusiness.com.au"
        maxLength={200}
        value={values.link}
        onChange={update('link')}
        error={errorFor('link')}
      />

      <Field
        tone="night"
        as="textarea"
        label={`Optional: in ${ANSWER_WORD_LIMIT} words or fewer, why does your business need a new website?`}
        id={fieldId('entry_answer')}
        name="entry_answer"
        rows={3}
        maxLength={400}
        value={values.entry_answer}
        onChange={update('entry_answer')}
        hint={
          <span className={cn('tabular-nums', overLimit && 'font-medium text-white/85')}>
            {words} of {ANSWER_WORD_LIMIT} words
          </span>
        }
        error={errorFor('entry_answer')}
      />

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

      <div className="space-y-1">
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
              I've read the{' '}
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
          'Enter the giveaway'
        )}
      </Action>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </form>
  );
}
