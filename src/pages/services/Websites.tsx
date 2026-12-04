import ServicePage from './ServicePage';
import { WebWireframe } from '../../sections/ServicesCardPeel';

export default function Websites() {
  return (
    <ServicePage
      path="/services/websites"
      title="Website Design for Tradies and Small Businesses | Hargrave Labs"
      description="Fast, mobile-first websites for tradies and owner-operators in Perth and Melbourne, built to turn Google searches into enquiries. Book a free 30-min call."
      service={{ name: 'Website design for tradies and small businesses', serviceType: 'Website design and development' }}
      label="Web Development"
      heading="Websites for tradies and small businesses in Perth and Melbourne"
      intro="Hargrave Labs designs and builds websites for tradies and owner-operated businesses in Perth, Melbourne and across Australia. Every site is built to load fast on a phone, say clearly what you do and where you work, and turn a Google search into a call, a booking or an enquiry."
      wireframe={<WebWireframe />}
      list={{
        heading: 'What you get',
        items: [
          'A custom design built around your brand, not a template.',
          'Mobile-first pages that load fast on a phone, even on a worksite.',
          'A clear section or page for each service you offer and the areas you cover, so Google and AI search tools know exactly what you do and where.',
          'Online booking or an enquiry form that lands straight in your inbox.',
          'An editor so you can change text, prices and photos yourself, if you want to.',
          'Search basics set up from day one: page titles, descriptions, structured data and a sitemap.',
          'Fast, secure hosting on Cloudflare.',
        ],
      }}
      steps={{
        heading: 'How it works',
        items: [
          { title: 'Free 30-minute call.', desc: 'You tell us how customers find you and what the site needs to do.' },
          { title: 'Written quote and plan.', desc: 'You know the scope and the timeline before any work starts.' },
          { title: 'Design and build.', desc: 'You review the site as it takes shape.' },
          { title: 'Launch.', desc: 'Your site goes live on your domain, set up for Google from day one.' },
        ],
      }}
      recentWork={{ heading: 'Recent work' }}
      cta={{ heading: 'Want a website that brings in work?', button: 'Book a free 30-minute call' }}
    />
  );
}
