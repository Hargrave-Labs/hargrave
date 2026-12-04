// Website pricing: the one place the plans, prices and terms live. The pricing page,
// its Offer JSON-LD and the FAQ answers about cost all describe these.

export interface Plan {
  name: string;
  /** Monthly price in AUD, or null when the job is quoted. */
  price: number | null;
  blurb: string;
  features: string[];
  featured?: boolean;
  cta: string;
}

/** Website plans run for this many months; then the site belongs to the client. */
export const TERM_MONTHS = 12;

export const LAUNCH_OFFER = 'Our first five website clients pay half price for their first 12 months.';

export const plans: Plan[] = [
  {
    name: 'Website',
    price: 79,
    blurb: 'A custom website built to turn searches into calls and quote requests.',
    features: [
      'Custom design, not a template',
      'Built for phones first',
      'Click-to-call and a quote form that lands on your phone',
      'Google Business Profile set up with your job photos',
      'Changes done for you within 2 business days',
      'Hosting and search basics included',
    ],
    cta: 'Get started',
  },
  {
    name: 'Website + service pages',
    price: 99,
    blurb: 'Everything in Website, plus a page for each of your main services.',
    features: [
      'Everything in Website',
      'Its own page for each of your main services',
      'Each page written around the job people search for',
      'More for Google and AI search tools to match',
    ],
    featured: true,
    cta: 'Get started',
  },
  {
    name: 'Custom',
    price: null,
    blurb: 'Bigger websites, online booking, web apps and AI automation.',
    features: [
      'Online booking and content editors',
      'Web applications',
      'AI automation for enquiries, quotes, reminders and invoices',
      'A written quote before any work starts',
    ],
    cta: 'Book a free 30-minute call',
  },
];

/** "$948" style total for a plan's minimum term. */
export function termTotal(price: number) {
  return `$${(price * TERM_MONTHS).toLocaleString('en-AU')}`;
}
