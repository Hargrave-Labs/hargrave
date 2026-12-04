// Website pricing: the one place the plans, prices and terms live. The pricing page, its
// Offer JSON-LD, the FAQ answers about cost and the home page's facts all read from here.
// No GST: Hargrave Labs isn't registered for it (Chris, 2026-12-04).

export interface Plan {
  id: 'website' | 'service-pages';
  name: string;
  /** Monthly price in AUD. */
  price: number;
  summary: string;
}

/** Payments until the site belongs to the client. */
export const TERM_MONTHS = 12;
/** Notice to cancel, any time. */
export const NOTICE_DAYS = 30;
/** Changes we make for the client each month, on the $99 plan only (Chris, 2026-12-04). */
export const CHANGE_HOURS = 1;

export const plans: Plan[] = [
  {
    id: 'website',
    name: 'Website',
    price: 79,
    summary: 'A custom site with a simple editor (CMS) built in, so you can change your own photos and text whenever you like.',
  },
  {
    id: 'service-pages',
    name: 'Website + service pages',
    price: 99,
    summary: `Everything in Website, plus its own page for each of your main services and up to ${CHANGE_HOURS} hour of changes a month, done for you.`,
  },
];

/** In every website plan. */
export const included: { name: string; detail: string }[] = [
  { name: 'A custom design', detail: 'Built around your business and brand, not a template.' },
  { name: 'Phones first', detail: 'Pages that load fast on a phone, even on a worksite.' },
  { name: 'Calls and quotes', detail: 'Click-to-call buttons and a quote form that lands on your phone.' },
  { name: 'Google Business Profile', detail: 'Set up properly with your job photos, as part of the build.' },
  { name: 'Your own editor (CMS)', detail: 'Change your photos and text yourself, whenever you like.' },
  { name: 'Search basics', detail: 'Page titles, descriptions, structured data and a sitemap from day one.' },
  { name: 'Hosting', detail: 'On Cloudflare, included in the monthly price.' },
];

/** Quoted in writing, on top of a plan. */
export const extras: { name: string; detail: string; href?: string }[] = [
  {
    name: 'Online booking',
    detail: 'Customers pick a service and a time on your site, through a booking system such as Square Appointments.',
  },
  {
    name: 'Changes made for you',
    detail: `On the $79 plan, or past the ${CHANGE_HOURS} hour a month that comes with the $99 plan.`,
  },
  { name: 'Web applications', detail: 'Tools your business runs on, built to order.' },
  {
    name: 'AI automation',
    detail: 'Replies to new enquiries, quotes, reminders and invoices, handled for you.',
    href: '/services/ai-automation',
  },
];

/** What keeping the site costs when a client leaves after `monthsPaid` payments. */
export function keepSiteCost(price: number, monthsPaid: number) {
  return Math.max(0, TERM_MONTHS - monthsPaid) * price;
}

export function aud(amount: number) {
  return `$${amount.toLocaleString('en-AU')}`;
}
