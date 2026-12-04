export interface FaqItem {
  question: string;
  /** Plain-text answer, used as-is on the page and in the FAQPage JSON-LD. */
  answer: string;
  /** Turns the first occurrence of `text` in the answer into a link. */
  link?: { text: string; href: string };
}

export const faqs: FaqItem[] = [
  {
    question: 'How much does a website cost?',
    answer:
      'It depends on what the site needs to do. A few pages that explain your services and take enquiries is a smaller job than a site with online booking, a content editor and automations behind it. We quote every job in writing after a free 30-minute call, once we know exactly what you need.',
  },
  {
    question: 'How long does a website take to build?',
    answer:
      'It depends on the number of pages and features, and how quickly content and feedback come back. You get a timeline with your quote, before any work starts.',
  },
  {
    question: 'Do you only work with businesses in Perth and Melbourne?',
    answer:
      "No. We're based in Perth and Melbourne and work with businesses anywhere in Australia. Calls and reviews happen online, so distance doesn't slow anything down.",
  },
  {
    question: 'Can I update my website myself?',
    answer:
      'Yes, if you want to. We can set your site up with a simple content editor so you can change services, prices, photos and text without touching code.',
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
      'Yes. We can connect your site to a booking system such as Square Appointments, so customers choose a service and a time without having to call you.',
  },
  {
    question: 'What happens on the free 30-minute call?',
    answer:
      "You tell us about your business, how customers find you and where your time goes. We tell you what we'd build, what it involves and whether we're the right fit. There's no obligation to go ahead.",
  },
  {
    question: 'How do I get started?',
    answer: "Book a free 30-minute call through our contact page and we'll take it from there.",
    link: { text: 'contact page', href: '/contact' },
  },
];
