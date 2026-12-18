// The Christmas giveaway (/giveaway). Dates and wording that the page, the terms and the
// entry endpoint must agree on live here. Rules doc: "Christmas giveaway: rules, prize
// and terms" (decided 12 Dec 2026).

/** Entries close at 11:59pm AEDT on Wednesday 23 December 2026. */
export const GIVEAWAY_CLOSES_AT = new Date('2026-12-23T23:59:59+11:00');

/** The day the winner is chosen, told and announced. */
export const GIVEAWAY_WINNER_DATE = 'Friday 25 December';

/** Sent with every entry, so the CRM can show which version of the terms was agreed to. */
export const GIVEAWAY_TERMS_VERSION = '2026-12-v1';

/** The marketing checkbox's wording, sent verbatim with a ticked box as the record of consent. */
export const GIVEAWAY_CONSENT_TEXT =
  'Send me occasional emails from Hargrave Labs about websites and offers. Unsubscribe any time.';

/** The optional answer's limit, checked in the browser and again by the endpoint. */
export const ANSWER_WORD_LIMIT = 25;

/**
 * The entry endpoint (GET for the timestamp token, POST for the entry): the hargrave-forms
 * Worker (code in hargrave-twenty/forms-worker), which writes the entry into Twenty CRM. It only
 * answers hargravelabs.com and www, so a local build points VITE_GIVEAWAY_ENDPOINT at a mock.
 */
export const GIVEAWAY_ENDPOINT: string =
  import.meta.env.VITE_GIVEAWAY_ENDPOINT || 'https://hargrave-forms.hargravelabs.workers.dev/api/giveaway-entry';

/**
 * Where the form saves its answers as the visitor goes (from the first step with a valid email or
 * mobile), so an entry that isn't finished can still be followed up: /api/giveaway-partial on the
 * same Worker, unless VITE_GIVEAWAY_PARTIAL_ENDPOINT says otherwise.
 */
export const GIVEAWAY_PARTIAL_ENDPOINT: string =
  import.meta.env.VITE_GIVEAWAY_PARTIAL_ENDPOINT || GIVEAWAY_ENDPOINT.replace(/giveaway-entry\/?$/, 'giveaway-partial');

/**
 * Cloudflare Turnstile's public site key: the "Hargrave Labs giveaway form" widget (Managed,
 * hargravelabs.com and www). The secret lives in the Worker. The widget refuses localhost, so a
 * local build sets VITE_TURNSTILE_SITE_KEY to the test key 1x00000000000000000000AA.
 */
export const TURNSTILE_SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAGr2OhpzR1E1lH8n';

export function giveawayClosed(now = Date.now()) {
  return now >= GIVEAWAY_CLOSES_AT.getTime();
}
