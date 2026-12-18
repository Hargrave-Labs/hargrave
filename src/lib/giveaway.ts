// The giveaway entry: checking it in the browser, the ad tags that travel with it, and the
// entry endpoint (/api/giveaway-entry on the hargrave-forms Worker). The endpoint checks everything again;
// these checks are for clear messages next to each field.
import {
  ANSWER_WORD_LIMIT,
  GIVEAWAY_CONSENT_TEXT,
  GIVEAWAY_ENDPOINT,
  GIVEAWAY_PARTIAL_ENDPOINT,
  GIVEAWAY_TERMS_VERSION,
} from '../config/giveaway';

/** The form's values, named as the endpoint names them. */
export interface EntryValues {
  business_name: string;
  contact_name: string;
  email: string;
  /** Optional: so we can call the winner. */
  mobile: string;
  /** Their website or social page. */
  link: string;
  /** The optional answer, 25 words or fewer. */
  entry_answer: string;
  terms_accepted: boolean;
  marketing_consent: boolean;
  /** The honeypot ("company_site"): hidden from people, so anything in it came from a bot. */
  company_site: string;
}

export type EntryField = Exclude<keyof EntryValues, 'company_site'>;
export type EntryErrors = Partial<Record<EntryField, string>>;

export const emptyEntry: EntryValues = {
  business_name: '',
  contact_name: '',
  email: '',
  mobile: '',
  link: '',
  entry_answer: '',
  terms_accepted: false,
  marketing_consent: false,
  company_site: '',
};

/* ─── Normalising ──────────────────────────────────────────────────── */

export function countWords(text: string) {
  const trimmed = text.trim();
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length;
}

/**
 * An Australian mobile as the CRM stores it: digits only, +61 or 61 becomes 0, so
 * "+61 412 345 678" and "0412 345 678" are both 0412345678. Null when it isn't one.
 * Matches normPhone() and the AU_MOBILE check in the hargrave-forms Worker.
 */
export function normaliseMobile(value: string): string | null {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('61') && digits.length === 11) digits = `0${digits.slice(2)}`;
  return /^04\d{8}$/.test(digits) ? digits : null;
}

/** A web address with https:// added when it has no scheme. Null when it isn't one. */
export function normaliseWebsite(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes('.') || /\s/.test(withScheme) || withScheme.length > 200) return null;
    return withScheme;
  } catch {
    return null;
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ─── Checking ─────────────────────────────────────────────────────── */

const MESSAGES = {
  business_name: 'Enter your business name.',
  contact_name: 'Enter your name.',
  mobile: 'Enter an Australian mobile number, like 0412 345 678, or leave this empty.',
  email: 'Enter your email address, like name@yourbusiness.com.au.',
  link: 'Enter a web address, like yourbusiness.com.au, or leave this empty.',
  entry_answer: `Keep your answer to ${ANSWER_WORD_LIMIT} words or fewer.`,
  terms_accepted: 'Tick this box to enter.',
} as const;

/** The message for one field, or undefined when it's fine. */
export function checkField(field: EntryField, values: EntryValues): string | undefined {
  const v = values[field];
  switch (field) {
    case 'business_name': {
      const n = String(v).trim().length;
      if (n === 0) return MESSAGES.business_name;
      if (n < 2 || n > 120) return 'Use 2 to 120 characters for your business name.';
      return undefined;
    }
    case 'contact_name': {
      const n = String(v).trim().length;
      if (n === 0) return MESSAGES.contact_name;
      if (n < 2 || n > 80) return 'Use 2 to 80 characters for your name.';
      return undefined;
    }
    case 'mobile':
      return String(v).trim() === '' || normaliseMobile(String(v)) ? undefined : MESSAGES.mobile;
    case 'email': {
      const email = String(v).trim();
      return EMAIL.test(email) && email.length <= 254 ? undefined : MESSAGES.email;
    }
    case 'link':
      return String(v).trim() === '' || normaliseWebsite(String(v)) ? undefined : MESSAGES.link;
    case 'entry_answer':
      return countWords(String(v)) > ANSWER_WORD_LIMIT ? MESSAGES.entry_answer : undefined;
    case 'terms_accepted':
      return v ? undefined : MESSAGES.terms_accepted;
    case 'marketing_consent':
      return undefined;
  }
}

/** Every field in form order, so the first error is the first one a visitor meets. */
export const ENTRY_FIELDS: EntryField[] = [
  'business_name',
  'contact_name',
  'email',
  'mobile',
  'link',
  'entry_answer',
  'terms_accepted',
  'marketing_consent',
];

export function checkEntry(values: EntryValues): EntryErrors {
  const errors: EntryErrors = {};
  for (const field of ENTRY_FIELDS) {
    const message = checkField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

/* ─── Ad tags ──────────────────────────────────────────────────────── */

const TRACKING_KEY = 'hl-giveaway-tracking';
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;

export type Tracking = Partial<Record<(typeof TAGS)[number] | 'referrer' | 'landing_url', string>>;

/**
 * Reads the ad tags from the address on arrival and keeps them for the visit (sessionStorage),
 * so they survive a reload or a look at the terms. A new set of tags (a fresh ad click)
 * replaces the old; a visit without tags keeps what's stored.
 */
export function captureTracking(): Tracking {
  let stored: Tracking = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(TRACKING_KEY) ?? '{}') as Tracking;
  } catch {
    stored = {};
  }

  const params = new URLSearchParams(window.location.search);
  const fresh: Tracking = {};
  for (const tag of TAGS) {
    const value = params.get(tag)?.trim();
    if (value) fresh[tag] = value.slice(0, 200);
  }

  let next = stored;
  if (Object.keys(fresh).length > 0) {
    next = { ...fresh };
    const referrer = externalReferrer();
    if (referrer) next.referrer = referrer;
  } else if (!stored.referrer) {
    const referrer = externalReferrer();
    if (referrer) next = { ...stored, referrer };
  }

  try {
    sessionStorage.setItem(TRACKING_KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage full: the tags still go with an entry made on this page.
  }
  return next;
}

/** The site that sent the visitor, when it isn't this one. */
function externalReferrer() {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    return ref && ref.origin !== window.location.origin ? ref.origin + ref.pathname : undefined;
  } catch {
    return undefined;
  }
}

/* ─── The endpoint ─────────────────────────────────────────────────── */

/** The endpoint drops a form sent less than 3 seconds after its token was issued as a bot. */
export const MIN_FILL_MS = 3_000;

export type StartReply = { kind: 'open'; token: string } | { kind: 'closed' } | { kind: 'unavailable' };

/** How long to wait before asking again for a start token that didn't come: twice, then give up. */
const START_RETRY_MS = [600, 1800];

/**
 * GET the signed "form opened" timestamp, asking again (quietly, after a short wait) when the
 * endpoint can't be reached. It also says whether entries are open (the campaign's closing
 * time lives in the CRM): closed comes back with no token.
 */
export async function fetchStartToken(signal?: AbortSignal): Promise<StartReply> {
  if (!GIVEAWAY_ENDPOINT) return { kind: 'unavailable' };
  for (let attempt = 0; ; attempt++) {
    const reply = await requestStartToken(signal);
    if (reply.kind !== 'unavailable' || signal?.aborted || attempt >= START_RETRY_MS.length) return reply;
    await new Promise((resolve) => setTimeout(resolve, START_RETRY_MS[attempt]));
  }
}

async function requestStartToken(signal?: AbortSignal): Promise<StartReply> {
  try {
    const res = await fetch(GIVEAWAY_ENDPOINT, { method: 'GET', signal, headers: { Accept: 'application/json' } });
    const body = (await res.json()) as { ok?: boolean; open?: unknown; token?: unknown };
    if (body.ok && body.open === false) return { kind: 'closed' };
    if (body.ok && typeof body.token === 'string') return { kind: 'open', token: body.token };
    return { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  }
}

/** How far the visitor got and for how long, sent with partial saves and the entry for the Worker's logs. */
export interface Engagement {
  /** The draft the partial saves were filed under. */
  draft_id: string;
  /** The Worker's reference to the partial record, once it has given one. */
  partial_ref?: string;
  /** Milliseconds since the page started loading. */
  time_on_page_ms: number;
  /** The furthest step reached, counted from 1 (7 is "check and send"). */
  furthest_step: number;
}

/** The JSON the endpoint takes (README.md in the hargrave-forms repo). */
export function entryPayload(
  values: EntryValues,
  extras: { tracking: Tracking; started: string; turnstileToken: string; engagement?: Engagement }
) {
  const answer = values.entry_answer.trim();
  const mobile = values.mobile.trim();
  return {
    business_name: values.business_name.trim(),
    contact_name: values.contact_name.trim(),
    email: values.email.trim().toLowerCase(),
    mobile: mobile === '' ? undefined : (normaliseMobile(mobile) ?? mobile),
    link: normaliseWebsite(values.link) ?? undefined,
    entry_answer: answer === '' ? undefined : answer,
    terms_accepted: values.terms_accepted,
    terms_version: GIVEAWAY_TERMS_VERSION,
    marketing_consent: values.marketing_consent,
    consent_text: values.marketing_consent ? GIVEAWAY_CONSENT_TEXT : undefined,
    ...extras.tracking,
    landing_url: window.location.origin + window.location.pathname,
    turnstile_token: extras.turnstileToken,
    started: extras.started,
    honeypot: values.company_site,
    ...extras.engagement,
  };
}

/* ─── Partial saves ────────────────────────────────────────────────── */

/** A random draft id (UUID v4), with a fallback for browsers without crypto.randomUUID. */
export function newDraftId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** True once the answers hold a valid email or Australian mobile: from then on they're saved as they go. */
export function hasContact(values: EntryValues) {
  return !checkField('email', values) || normaliseMobile(values.mobile) !== null;
}

/**
 * The answers so far, as /api/giveaway-partial takes them: only answers that pass their check,
 * so a half-typed email or link isn't stored.
 */
export function partialAnswers(values: EntryValues) {
  const ok = (field: EntryField) => !checkField(field, values) && String(values[field]).trim() !== '';
  return {
    business_name: ok('business_name') ? values.business_name.trim() : undefined,
    contact_name: ok('contact_name') ? values.contact_name.trim() : undefined,
    email: ok('email') ? values.email.trim().toLowerCase() : undefined,
    mobile: normaliseMobile(values.mobile) ?? undefined,
    link: ok('link') ? (normaliseWebsite(values.link) ?? undefined) : undefined,
    entry_answer: ok('entry_answer') ? values.entry_answer.trim() : undefined,
  };
}

export type PartialAnswers = ReturnType<typeof partialAnswers>;

export function partialPayload(
  answers: PartialAnswers,
  extras: { draftId: string; ref?: string; step: number; furthestStep: number; started: string; honeypot: string; tracking: Tracking }
) {
  return {
    draft_id: extras.draftId,
    ref: extras.ref,
    step: extras.step,
    furthest_step: extras.furthestStep,
    time_on_page_ms: Math.round(performance.now()),
    started: extras.started,
    honeypot: extras.honeypot,
    ...answers,
    ...extras.tracking,
    landing_url: window.location.origin + window.location.pathname,
  };
}

export type PartialResult = { kind: 'saved'; ref?: string } | { kind: 'closed' } | { kind: 'reload' } | { kind: 'failed' };

/**
 * POSTs a partial save. Sent as text/plain, so the browser makes one request and no CORS
 * preflight; keepalive lets it finish if the page is closed straight after. Never throws.
 */
export async function savePartial(payload: ReturnType<typeof partialPayload>): Promise<PartialResult> {
  if (!GIVEAWAY_PARTIAL_ENDPOINT) return { kind: 'failed' };
  try {
    const res = await fetch(GIVEAWAY_PARTIAL_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: unknown; closed?: unknown; error?: unknown };
    if (res.ok && body.ok) {
      if (body.closed === true) return { kind: 'closed' };
      return { kind: 'saved', ref: typeof body.ref === 'string' ? body.ref : undefined };
    }
    if (res.status === 410) return { kind: 'closed' };
    if (res.status === 400 && typeof body.error === 'string' && /reload/i.test(body.error)) return { kind: 'reload' };
    return { kind: 'failed' };
  } catch {
    return { kind: 'failed' };
  }
}

/** The same save by navigator.sendBeacon, for a page being hidden or closed. True if the browser queued it. */
export function beaconPartial(payload: ReturnType<typeof partialPayload>): boolean {
  if (!GIVEAWAY_PARTIAL_ENDPOINT || typeof navigator.sendBeacon !== 'function') return false;
  try {
    return navigator.sendBeacon(GIVEAWAY_PARTIAL_ENDPOINT, new Blob([JSON.stringify(payload)], { type: 'text/plain;charset=UTF-8' }));
  } catch {
    return false;
  }
}

/** The fields the endpoint may name in an error, which this form can show. */
const SERVER_FIELDS = new Set<string>(ENTRY_FIELDS);

export type SubmitResult =
  | { kind: 'ok' }
  | { kind: 'fields'; errors: EntryErrors }
  | { kind: 'reload' }
  | { kind: 'closed'; message?: string }
  | { kind: 'error'; message?: string };

export async function submitEntry(payload: ReturnType<typeof entryPayload>): Promise<SubmitResult> {
  if (!GIVEAWAY_ENDPOINT) return { kind: 'error' };
  let res: Response;
  let body: { ok?: boolean; error?: unknown; closed?: unknown; fields?: unknown; errors?: unknown } = {};
  try {
    res = await fetch(GIVEAWAY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    body = (await res.json().catch(() => ({}))) as typeof body;
  } catch {
    return { kind: 'error' };
  }

  if (res.ok && body.ok) return { kind: 'ok' };

  const message = typeof body.error === 'string' ? body.error : undefined;
  // 410: the campaign has closed (the CRM holds the closing time).
  if (res.status === 410 || body.closed === true) return { kind: 'closed', message };

  const serverFields = (body.fields ?? body.errors) as Record<string, unknown> | undefined;
  if (serverFields && typeof serverFields === 'object') {
    const errors: EntryErrors = {};
    let unmatched = false;
    for (const [name, text] of Object.entries(serverFields)) {
      if (SERVER_FIELDS.has(name) && typeof text === 'string') errors[name as EntryField] ??= text;
      else unmatched = true;
    }
    // A rule this form doesn't ask about (or no message at all) can't be fixed here.
    if (!unmatched && Object.keys(errors).length > 0) return { kind: 'fields', errors };
    return { kind: 'error' };
  }

  // A missing or stale "form opened" token: fetch a new one and send again.
  if (res.status === 400 && message && /reload/i.test(message)) return { kind: 'reload' };
  // Rate limits and a failed person check come with their own plain message.
  if ((res.status === 400 || res.status === 429) && message) return { kind: 'error', message };
  return { kind: 'error' };
}

/** The longest name the preview address shows before it's cut short with an ellipsis. */
const PREVIEW_SLUG_MAX = 18;

/**
 * A business name as a made-up address for the preview: "Smith & Sons Plumbing" →
 * "smithsonsplumbing.com.au". A long name is cut short before ".com.au", never after:
 * "Coastline Plumbing & Gasfitting" → "coastlineplumbing….com.au".
 */
export function previewDomain(name: string) {
  const slug = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  const shown = slug.length > PREVIEW_SLUG_MAX ? `${slug.slice(0, PREVIEW_SLUG_MAX - 1)}…` : slug;
  return `${shown || 'yourbusiness'}.com.au`;
}
