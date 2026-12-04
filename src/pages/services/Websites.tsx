import ServicePage from './ServicePage';
import { WebWireframe } from '../../sections/ServicesCardPeel';

export default function Websites() {
  return (
    <ServicePage
      path="/services/websites"
      title="Website Design for Tradies and Small Businesses | Hargrave Labs"
      description="Fast, mobile-first websites for tradies and small businesses across Australia, built to turn Google searches into enquiries. $0 upfront, from $79 a month."
      service={{ name: 'Website design for tradies and small businesses', serviceType: 'Website design and development' }}
      label="Web Development"
      heading="Websites for tradies and small businesses across Australia"
      intro="Hargrave Labs designs and builds websites for tradies and owner-operated businesses right across Australia, from our bases in Perth and Melbourne. Every site is built to load fast on a phone, say clearly what you do and where you work, and turn a Google search into a call, a booking or an enquiry."
      wireframe={<WebWireframe />}
      list={{
        heading: 'What you get',
        items: [
          'A custom design built around your brand, not a template.',
          'Mobile-first pages that load fast on a phone, even on a worksite.',
          'Click-to-call buttons and a quote form that lands on your phone.',
          'Your Google Business Profile set up properly with your job photos.',
          'A simple editor (CMS), so you can change your own photos and text.',
          'Search basics set up from day one: page titles, descriptions, structured data and a sitemap.',
          'On the $99 plan, its own page for each of your main services, so Google and AI search tools know exactly what you do, plus up to 1 hour of changes a month, done for you.',
          'Fast, secure hosting on Cloudflare.',
        ],
      }}
      steps={{
        heading: 'How it works',
        items: [
          { title: 'Free 30-minute call.', desc: 'You tell us how customers find you and what the site needs to do.' },
          { title: 'Pick a plan.', desc: '$0 upfront, then $79 or $99 a month. Bigger builds get a written quote.' },
          { title: 'Design and build.', desc: 'You review the site as it takes shape.' },
          { title: 'Launch.', desc: 'Your site goes live on your domain, set up for Google from day one.' },
        ],
      }}
      recentWork={{ heading: 'Recent work' }}
      cta={{
        heading: 'Want a website that brings in work?',
        button: 'Book a free 30-minute call',
        secondary: { label: 'See pricing', href: '/pricing' },
      }}
    />
  );
}
