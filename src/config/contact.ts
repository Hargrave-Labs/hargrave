// The contact form (#contact on the home page). Enquiries go to the hargrave-forms Worker,
// which checks Turnstile and writes them into Twenty as a Website Enquiry; the form says
// "sent" only when Twenty has it. Web3Forms emails Hargrave a copy as a notice.

/**
 * The Worker's enquiry route (GET for the timestamp token, POST for the enquiry). It only
 * answers hargravelabs.com and www, so a local build points VITE_CONTACT_ENDPOINT at a mock.
 */
export const CONTACT_ENDPOINT: string =
  import.meta.env.VITE_CONTACT_ENDPOINT || 'https://hargrave-forms.hargravelabs.workers.dev/api/contact-enquiry';

/**
 * Cloudflare Turnstile's public site key: the widget named "Hargrave Labs giveaway form" in the
 * Cloudflare dashboard (Managed, hargravelabs.com and www; it was made for the giveaway, archived
 * in December 2026). The secret lives in the Worker. The widget refuses localhost, so a local
 * build sets VITE_TURNSTILE_SITE_KEY to the test key 1x00000000000000000000AA.
 */
export const TURNSTILE_SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAGr2OhpzR1E1lH8n';

/** Turnstile's action for this form. The Worker refuses a token made for another form. */
export const CONTACT_TURNSTILE_ACTION = 'contact-enquiry';

/**
 * Web3Forms' access key for the emailed notice. Not a secret: Web3Forms keys are made to sit
 * in the page, and this one only sends to Hargrave's inbox.
 */
export const WEB3FORMS_ACCESS_KEY = '87c30b6d-7ab7-48b0-942d-89535f0216ed';

/** The company sizes on offer. The Worker accepts only these (or none). */
export const COMPANY_SIZES = ['1-10 employees', '11-50 employees', '51-200 employees', '200+ employees'] as const;

/** The message's limit, checked in the browser and again by the Worker. */
export const MESSAGE_LIMIT = 5000;
