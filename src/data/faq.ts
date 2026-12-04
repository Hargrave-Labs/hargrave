import { CHANGE_HOURS, NOTICE_DAYS, TERM_MONTHS, aud, plans } from './pricing';

export interface FaqItem {
  question: string;
  /** Plain-text answer, used as-is on the page and in the FAQPage JSON-LD. */
  answer: string;
  /** Turns the first occurrence of `text` in the answer into a link. */
  link?: { text: string; href: string };
}

// Prices and terms come from src/data/pricing.ts.
const [website, servicePages] = plans;

export const faqs: FaqItem[] = [
  {
    question: 'How much does a website cost?',
    answer: `$0 upfront, then ${aud(website.price)} a month with an editor so you can change your own photos and text, or ${aud(servicePages.price)} a month with its own page for each of your main services and up to ${CHANGE_HOURS} hour of changes a month done for you. There's no GST to add, and after ${TERM_MONTHS} payments the site is yours. Online booking, a content editor, web apps and AI automation are quoted on top. Our pricing page has the details.`,
    link: { text: 'pricing page', href: '/pricing' },
  },
  {
    question: "What's included in the monthly price?",
    answer: `The design and build, hosting, your Google Business Profile set up with your job photos, click-to-call and a quote form that lands on your phone, and an editor (CMS) so you can change your own photos and text. The ${aud(servicePages.price)} plan adds a page for each main service and up to ${CHANGE_HOURS} hour of changes a month, done for you. There's nothing to pay upfront.`,
  },
  {
    question: 'Can I cancel?',
    answer: `Yes, any time, with ${NOTICE_DAYS} days' notice. Inside the first ${TERM_MONTHS} months you can keep the site by paying the months left on your plan; otherwise we take it down.`,
  },
  {
    question: `What happens after ${TERM_MONTHS} months?`,
    answer: 'The site is yours. Stay on month to month for hosting and changes, or take it wherever you like.',
  },
  {
    question: 'Is GST included?',
    answer: `There's none to add. Hargrave Labs isn't registered for GST, so ${aud(website.price)} a month is ${aud(website.price)} a month.`,
  },
  {
    question: 'Can I update my website myself?',
    answer: `Yes. Every site comes with a simple editor (CMS), so you can change your photos and text without touching code. On the ${aud(servicePages.price)} plan we also make up to ${CHANGE_HOURS} hour of changes a month for you.`,
  },
  {
    question: 'How long does a website take to build?',
    answer:
      'It depends on the number of pages and features, and how quickly content and feedback come back. You get a timeline before any work starts.',
  },
  {
    question: 'Do you work with businesses anywhere in Australia?',
    answer:
      "Yes. We're based in Perth and Melbourne and work with businesses right across Australia. Calls and reviews happen online, so distance doesn't slow anything down.",
  },
  {
    question: 'Will my website show up on Google?',
    answer:
      "Every site we build has the search basics set up from day one: fast pages, a clear page for each service and area, page titles and descriptions, structured data and a sitemap for Google. Nobody can honestly guarantee a ranking or a spot in Google's AI Overview, but these are the things search engines and AI tools read when they decide who to show.",
  },
  {
    question: 'What can you automate for my business?',
    answer:
      "Most repetitive admin: replying to new enquiries, booking jobs in, sending quotes, reminders and invoices, asking customers for a review, and moving information between the tools you already use. On the free call we'll point out which jobs are worth automating first.",
  },
  {
    question: 'Can my website take bookings online?',
    answer:
      'Yes. We can connect your site to a booking system such as Square Appointments, so customers choose a service and a time without having to call you. Booking is quoted on top of the website plans.',
  },
  {
    question: 'What happens on the free 30-minute call?',
    answer:
      "You tell us about your business, how customers find you and where your time goes. We tell you what we'd build, which plan suits you and whether we're the right fit. There's no obligation to go ahead.",
  },
  {
    question: 'How do I get started?',
    answer: "Book a free 30-minute call through our contact page and we'll take it from there.",
    link: { text: 'contact page', href: '/contact' },
  },
];
