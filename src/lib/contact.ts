// The contact form's enquiry: checking it in the browser, the hargrave-forms Worker's
// /api/contact-enquiry (which writes it into Twenty), and the Web3Forms email notice.
// The Worker checks everything again; these checks are for clear messages next to each field.
import { COMPANY_SIZES, CONTACT_ENDPOINT, MESSAGE_LIMIT, WEB3FORMS_ACCESS_KEY } from '../config/contact';
import type { Tracking } from './tracking';

/** The form's values, named as the Worker names them. */
export interface EnquiryValues {
  first_name: string;
  last_name: string;
  email: string;
  company_size: string;
  message: string;
  /** The honeypot ("company_site"): hidden from people, so anything in it came from a bot. */
  company_site: string;
}

export type EnquiryField = Exclude<keyof EnquiryValues, 'company_site'>;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const emptyEnquiry: EnquiryValues = {
  first_name: '',
  last_name: '',
  email: '',
  company_size: '',
  message: '',
  company_site: '',
};

/** Every field in form order, so the first error is the first one a visitor meets. */
export const ENQUIRY_FIELDS: EnquiryField[] = ['first_name', 'last_name', 'email', 'company_size', 'message'];

/* ─── Pre-filling the message ──────────────────────────────────────── */

/**
 * A window CustomEvent the contact form listens for, with detail { message: string }. It puts
 * the message in the form's message field when that's still empty (never over what the
 * visitor typed), and leaves the steps alone. Only a form on the page hears it: send it from
 * the home page, where the form is (prefillEnquiry does). Ignored once the form has been sent.
 */
export const PREFILL_ENQUIRY_EVENT = 'hargrave:prefill-enquiry';

export interface PrefillEnquiryDetail {
  message: string;
}

/** Sends PREFILL_ENQUIRY_EVENT: "Book a 15-min intro" fills in the message it implies. */
export function prefillEnquiry(message: string) {
  window.dispatchEvent(new CustomEvent<PrefillEnquiryDetail>(PREFILL_ENQUIRY_EVENT, { detail: { message } }));
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The message for one field, or undefined when it's fine. Worded as the Worker words it. */
export function checkField(field: EnquiryField, values: EnquiryValues): string | undefined {
  const v = values[field].trim();
  switch (field) {
    case 'first_name':
      if (v === '') return 'Enter your first name.';
      return v.length > 80 ? 'Use 80 characters or fewer.' : undefined;
    case 'last_name':
      return v.length > 80 ? 'Use 80 characters or fewer.' : undefined;
    case 'email':
      return EMAIL.test(v) && v.length <= 254 ? undefined : 'Enter your email address, like name@company.com.';
    case 'company_size':
      return v === '' || (COMPANY_SIZES as readonly string[]).includes(v)
        ? undefined
        : 'Choose a company size from the list.';
    case 'message':
      return v.length > MESSAGE_LIMIT ? 'Keep your message to 5,000 characters or fewer.' : undefined;
  }
}

export function checkEnquiry(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  for (const field of ENQUIRY_FIELDS) {
    const message = checkField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

/* ─── The endpoint ─────────────────────────────────────────────────── */

/** The Worker drops a form sent less than 3 seconds after its token was issued as a bot. */
export const MIN_FILL_MS = 3_000;

/** How long to wait before asking again for a start token that didn't come: twice, then give up. */
const START_RETRY_MS = [600, 1800];

async function requestStartToken(signal?: AbortSignal): Promise<string | null> {
  try {
    const res = await fetch(CONTACT_ENDPOINT, { method: 'GET', signal, headers: { Accept: 'application/json' } });
    const body = (await res.json()) as { ok?: boolean; token?: unknown };
    return body.ok && typeof body.token === 'string' ? body.token : null;
  } catch {
    return null;
  }
}

/**
 * GET the signed "form opened" timestamp, asking again (quietly, after a short wait) when it
 * doesn't come. Null when the Worker still can't be reached.
 */
export async function fetchStartToken(signal?: AbortSignal): Promise<string | null> {
  if (!CONTACT_ENDPOINT) return null;
  for (let attempt = 0; ; attempt++) {
    const token = await requestStartToken(signal);
    if (token || signal?.aborted || attempt >= START_RETRY_MS.length) return token;
    await new Promise((resolve) => setTimeout(resolve, START_RETRY_MS[attempt]));
  }
}

export function enquiryPayload(
  values: EnquiryValues,
  extras: { tracking: Tracking; started: string; turnstileToken: string }
) {
  const optional = (v: string) => (v.trim() === '' ? undefined : v.trim());
  return {
    first_name: values.first_name.trim(),
    last_name: optional(values.last_name),
    email: values.email.trim().toLowerCase(),
    company_size: optional(values.company_size),
    message: optional(values.message),
    ...extras.tracking,
    landing_url: window.location.origin + window.location.pathname,
    turnstile_token: extras.turnstileToken,
    started: extras.started,
    honeypot: values.company_site,
  };
}

const SERVER_FIELDS = new Set<string>(ENQUIRY_FIELDS);

export type SubmitResult =
  /** Twenty has it. enquiryId is missing only when the Worker quietly dropped a bot. */
  | { kind: 'ok'; enquiryId?: string }
  | { kind: 'fields'; errors: EnquiryErrors }
  /** The "form opened" token was refused: fetch a new one and send again. */
  | { kind: 'reload' }
  /** Refused for a reason the visitor can act on (the person check, too many sends). */
  | { kind: 'refused'; message?: string }
  /** The Worker or Twenty didn't take it: nothing was saved. */
  | { kind: 'failed' };

export async function submitEnquiry(payload: ReturnType<typeof enquiryPayload>): Promise<SubmitResult> {
  if (!CONTACT_ENDPOINT) return { kind: 'failed' };
  let res: Response;
  let body: { ok?: boolean; error?: unknown; fields?: unknown; enquiry_id?: unknown } = {};
  try {
    res = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    body = (await res.json().catch(() => ({}))) as typeof body;
  } catch {
    return { kind: 'failed' };
  }

  if (res.ok && body.ok === true) {
    return { kind: 'ok', enquiryId: typeof body.enquiry_id === 'string' ? body.enquiry_id : undefined };
  }
  if (res.status >= 500 || res.status < 400) return { kind: 'failed' };

  const message = typeof body.error === 'string' ? body.error : undefined;
  const serverFields = body.fields as Record<string, unknown> | undefined;
  if (serverFields && typeof serverFields === 'object') {
    const errors: EnquiryErrors = {};
    for (const [name, text] of Object.entries(serverFields)) {
      if (SERVER_FIELDS.has(name) && typeof text === 'string') errors[name as EnquiryField] ??= text;
    }
    if (Object.keys(errors).length > 0) return { kind: 'fields', errors };
  }
  if (res.status === 400 && message && /reload/i.test(message)) return { kind: 'reload' };
  if ((res.status === 400 || res.status === 429) && message) return { kind: 'refused', message };
  return { kind: 'failed' };
}

/* ─── The emailed notice ───────────────────────────────────────────── */

/**
 * Emails Hargrave a copy through Web3Forms, saying whether Twenty has it. Sent after the
 * Worker answers: as a notice when the enquiry was saved, and as the only copy when Twenty
 * couldn't take it (the visitor is told it didn't go through, but the message isn't lost).
 * Never sent for an enquiry the Worker refused. Its own failure doesn't change what the
 * visitor sees.
 */
export function sendNotice(values: EnquiryValues, saved: { enquiryId: string } | null) {
  const name = [values.first_name.trim(), values.last_name.trim()].filter(Boolean).join(' ');
  const data = new FormData();
  data.set('access_key', WEB3FORMS_ACCESS_KEY);
  data.set(
    'subject',
    saved ? 'New enquiry from Hargrave Labs website' : 'Website enquiry NOT saved in Twenty: add it by hand'
  );
  data.set('from_name', 'Hargrave Labs website');
  data.set('name', name);
  data.set('email', values.email.trim());
  data.set('first_name', values.first_name.trim());
  data.set('last_name', values.last_name.trim());
  data.set('company_size', values.company_size);
  data.set('message', values.message.trim());
  data.set(
    'twenty',
    saved
      ? `Saved in Twenty as a Website Enquiry (${saved.enquiryId}).`
      : "Not saved: the CRM didn't take it, and the visitor was told it didn't go through."
  );
  void fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, keepalive: true }).catch(() => {
    // The notice is extra: Twenty (or the visitor's retry) is the record.
  });
}
