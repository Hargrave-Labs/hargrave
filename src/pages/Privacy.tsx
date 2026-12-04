import { useEffect, type ReactNode } from 'react';
import { siteConfig } from '../config/site';
import { HLMark } from '../components/ui/HLMark';
import { PageHead } from '../components/PageHead';
import { CurrentYear } from '../components/CurrentYear';

const LAST_UPDATED = '2 December 2026';

interface PolicySection {
  title: string;
  body: ReactNode;
}

const mail = (
  <a href={`mailto:${siteConfig.email}`} className="text-zinc-900 underline underline-offset-2 hover:text-emerald-600">
    {siteConfig.email}
  </a>
);

const sections: PolicySection[] = [
  {
    title: 'What we collect',
    body: (
      <ul>
        <li>
          <strong>Enquiries.</strong> When you use the contact form we receive your first and last name, email
          address, company size and message. The form is delivered to us by Web3Forms, which emails it to us.
        </li>
        <li>
          <strong>Client portal.</strong> Clients sign in to app.hargravelabs.com with their email address, using a
          one-time sign-in link or code we email to them. We store your email address, your change requests and any
          files you attach. The portal runs on Supabase, and your browser keeps your sign-in session in local storage
          so you stay signed in.
        </li>
        <li>
          <strong>Email.</strong> If you email us or we work together, we keep that correspondence.
        </li>
        <li>
          <strong>Outreach.</strong> We contact local businesses that might want a new website. We only use contact
          details a business has published itself, on its own website or its Google Business Profile, such as its
          name, phone number and published email address. We never guess email addresses.
        </li>
        <li>
          <strong>Texts for our clients.</strong> On plans that include review requests or missed-call text-back, we
          send texts on our client's behalf. For that we receive a customer's mobile number, either from our client
          after a job or because the customer called our client's business, along with any replies. We use these only
          to provide that service to our client, and you can ask us to stop texting you at any time.
        </li>
        <li>
          <strong>Visiting this site.</strong> We don't use analytics, advertising trackers or cookies on
          hargravelabs.com. The site loads fonts from Google Fonts, so your browser connects to Google's servers, and
          our host, Cloudflare, processes basic request details such as your IP address to deliver and protect the
          site.
        </li>
      </ul>
    ),
  },
  {
    title: 'How we use it',
    body: (
      <ul>
        <li>To reply to enquiries, and to quote for, deliver and support our work.</li>
        <li>To run the client portal.</li>
        <li>To send review requests and missed-call texts for clients who use those services.</li>
        <li>To contact businesses about our services, and to honour requests to stop.</li>
        <li>We don't sell personal information, and we don't use it for advertising.</li>
      </ul>
    ),
  },
  {
    title: 'Our Gmail integration',
    body: (
      <>
        <p>
          We run our outreach with our own tool, Sellbird, which connects to our own Gmail account ({mail}) through
          Google's API. It isn't offered to anyone else, and it never accesses anyone else's Google account.
        </p>
        <ul>
          <li>
            <strong>What it accesses:</strong> messages in our own mailbox, mainly replies to our outreach and the
            emails we send.
          </li>
          <li>
            <strong>Why:</strong> to send emails we've approved, to notice replies and requests to stop, and to keep
            our outreach records accurate.
          </li>
          <li>
            <strong>Where it goes:</strong> it's stored on our own computer. To sort replies and help draft
            responses, the text of a reply may be processed by Anthropic's Claude AI service.
          </li>
          <li>
            <strong>Sharing:</strong> we don't sell this data, use it for advertising, or let anyone read it except
            where needed for these purposes, for security, or to comply with the law.
          </li>
        </ul>
        <p>
          Hargrave Labs' use and transfer of information received from Google APIs adheres to the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className="text-zinc-900 underline underline-offset-2 hover:text-emerald-600"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
      </>
    ),
  },
  {
    title: 'Who we share it with',
    body: (
      <p>
        Only the service providers that run these things for us: Web3Forms (contact form), Supabase (client portal),
        Cloudflare (hosting), Google (Gmail and Google Fonts), Twilio (texts and calls for our clients) and Anthropic (AI
        processing of outreach replies). Some of
        them store data outside Australia, including in the United States.
      </p>
    ),
  },
  {
    title: 'How long we keep it',
    body: (
      <ul>
        <li>
          Enquiries, client records and portal files: while we work together, and afterwards for as long as we need
          them for our records and our tax and legal obligations.
        </li>
        <li>Outreach contact details: while they're relevant to our outreach.</li>
        <li>Customer numbers and texts we handle for a client: while we provide that service to them.</li>
        <li>
          If you ask us to stop contacting you, we keep your address on a do-not-contact list so we never email you
          again.
        </li>
      </ul>
    ),
  },
  {
    title: 'Your choices',
    body: (
      <ul>
        <li>
          To see what we hold about you, or to have it corrected or deleted, email {mail}. We'll reply within 30
          days.
        </li>
        <li>To stop hearing from us, reply to any of our emails and tell us. We won't email you again.</li>
        <li>
          If you're not happy with our response, you can complain to the Office of the Australian Information
          Commissioner at{' '}
          <a href="https://www.oaic.gov.au" className="text-zinc-900 underline underline-offset-2 hover:text-emerald-600">
            oaic.gov.au
          </a>
          .
        </li>
      </ul>
    ),
  },
  {
    title: 'Changes to this policy',
    body: <p>If anything changes, we'll update this page and the date at the top.</p>,
  },
];

export default function Privacy() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-surface text-zinc-600">
      <PageHead
        path="/privacy"
        title={`Privacy policy | ${siteConfig.name}`}
        description={`How ${siteConfig.name} handles personal information: what we collect, why, and what we do with it.`}
      />
      <header className="mx-auto max-w-3xl px-6 pt-10">
        <a href="/" className="inline-flex items-center gap-2 text-zinc-900 font-semibold tracking-[-0.03em]">
          <HLMark className="h-[0.95em]" />
          {siteConfig.name}
        </a>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
        <p className="label-style">Privacy</p>
        <h1 className="mt-4 text-4xl sm:text-5xl font-semibold text-zinc-900 tracking-[-0.04em] leading-[1.05]">
          Privacy policy
        </h1>
        <p className="mt-4 text-sm text-zinc-500">Last updated {LAST_UPDATED}</p>
        <p className="mt-8 text-lg leading-relaxed font-light">
          {siteConfig.name} is a web design and AI automation studio with people in Perth and Melbourne, Australia.
          This policy explains what personal information we collect, why, and what we do with it. Questions go to{' '}
          {mail} or{' '}
          <a href={`tel:${siteConfig.phoneHref}`} className="whitespace-nowrap text-zinc-900 underline underline-offset-2 hover:text-emerald-600">
            {siteConfig.phone}
          </a>
          .
        </p>

        {sections.map((section) => (
          <section key={section.title} className="mt-12">
            <h2 className="text-2xl font-semibold text-zinc-900 tracking-[-0.03em]">{section.title}</h2>
            <div className="mt-4 space-y-4 leading-relaxed font-light [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-3 [&_strong]:font-semibold [&_strong]:text-zinc-900">
              {section.body}
            </div>
          </section>
        ))}
      </main>

      <footer className="mx-auto max-w-3xl px-6 pb-12 text-xs text-zinc-500">
        &copy; <CurrentYear /> {siteConfig.name}.{' '}
        <a href="/" className="underline underline-offset-2 hover:text-zinc-900">
          Back to the home page
        </a>
      </footer>
    </div>
  );
}
