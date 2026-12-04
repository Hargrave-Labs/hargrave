import ServicePage from './ServicePage';
import { AiWireframe } from '../../sections/ServicesCardPeel';

export default function AiAutomation() {
  return (
    <ServicePage
      path="/services/ai-automation"
      title="AI Automation for Small Businesses | Hargrave Labs"
      description="We build AI and n8n automations that answer enquiries, send quotes and follow-ups, and keep your admin moving while you're on the tools. Free 30-min call."
      service={{ name: 'AI automation for tradies and small businesses', serviceType: 'AI automation' }}
      label="AI Automation"
      heading="AI automation for tradies and small businesses"
      intro="Hargrave Labs builds automations that take repetitive admin off your plate: replying to new enquiries, sending quotes and reminders, updating your records and passing jobs to the right person. We build them on n8n and connect them to the tools you already use, so the only thing that changes is the admin you no longer have to do."
      wireframe={<AiWireframe />}
      list={{
        heading: 'Jobs worth automating',
        items: [
          'Reply to every new enquiry within minutes, even at 2am.',
          'Follow up quotes and send appointment reminders automatically.',
          'Bring enquiries from your website, email and socials into one list.',
          'Send invoices and chase the overdue ones.',
          'Ask every customer for a Google review when a job is finished.',
          'Get a weekly summary of enquiries, jobs and revenue in your inbox.',
        ],
      }}
      steps={{
        heading: 'How it works',
        items: [
          { title: 'Free 30-minute call.', desc: 'Walk us through your week and where the admin piles up.' },
          { title: 'A plan and a quote.', desc: 'We map each automation step by step and quote it.' },
          { title: 'Build and test.', desc: 'We build it, test it on real examples from your business, then switch it on.' },
        ],
      }}
      cta={{ heading: 'Want less admin and more time on the tools?', button: 'Book a free 30-minute call' }}
      isAI
    />
  );
}
