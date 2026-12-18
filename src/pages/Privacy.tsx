import { useEffect, type ReactNode } from 'react';
import { siteConfig } from '../config/site';
import { webAnalyticsOn } from '../config/analytics';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Container } from '../components/ui/Container';
import { TextLink } from '../components/ui/TextLink';
import { Lead, PageHeading, Subheading } from '../components/ui/Typography';

const LAST_UPDATED = '18 December 2026';

interface PolicySection {
  title: string;
  body: ReactNode;
}

const mail = (
  <TextLink inline href={`mailto:${siteConfig.email}`} className="[overflow-wrap:anywhere]">
    {siteConfig.email}
  </TextLink>
);

const sections: PolicySection[] = [
  {
    title: 'What we collect',
    body: (
      <ul>
        <li>
          <strong>Enquiries.</strong> When you use the contact form we receive your first and last name, email
          address, company size and message, along with the page you sent it from, the ad tags in the link you
          followed (UTM tags and Meta’s click ID) and the site that sent you there. Enquiries are stored in our own
          CRM, which we host ourselves in Australia, and Web3Forms also emails us a copy. To stop repeat and
          automated messages, we keep a scrambled (hashed) form of your IP address, never the address itself, and a
          Cloudflare Turnstile spam check runs on the form.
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
          send texts on our client’s behalf. For that we receive a customer’s mobile number, either from our client
          after a job or because the customer called our client’s business, along with any replies. We use these only
          to provide that service to our client, and you can ask us to stop texting you at any time.
        </li>
        <li>
          <strong>Giveaway entries.</strong> When you enter our Christmas giveaway we collect your business name, your
          name and email address, your mobile number and your website or social page if you give them, and your
          answer to the optional question. From the step where you give your email address or mobile, the entry form
          saves your answers to our CRM as you go, so we can help you finish an entry you started but didn’t send.
          We only contact you about finishing it, and it isn’t in the giveaway until you send it. We also record whether you ticked the marketing box (with its wording and when you
          ticked it), when you agreed to the giveaway terms, the ad tags in the link you followed (UTM tags and
          Meta’s click ID), the page you entered from and the site that sent you there. To stop repeat and automated
          entries, we keep a scrambled (hashed) form of your IP address, never the address itself. Entries are
          stored in our own CRM, which we host ourselves in Australia, and its encrypted backups are kept with
          Supabase in Sydney. A Cloudflare Turnstile spam check runs on the entry form.
        </li>
        <li>
          <strong>Visiting this site.</strong>{' '}
          {webAnalyticsOn ? (
            <>
              We use Cloudflare Web Analytics to count visits and see how quickly our pages load. It records the
              pages you view, the site that sent you, your browser, device type and country, and how long each page
              took to load. It doesn’t use cookies or store anything in your browser, it doesn’t track you across
              other sites, and Cloudflare discards your IP address rather than storing it. We don’t use advertising
              trackers, and the site itself sets no cookies.
            </>
          ) : (
            <>
              We don’t use analytics or advertising trackers on hargravelabs.com, and the site itself sets no
              cookies.
            </>
          )}{' '}
          Our host, Cloudflare, processes basic request details such as your IP address to deliver and protect
          the site, and serves the site’s fonts itself, so loading a page doesn’t connect you to Google. On the giveaway page and the contact form, Cloudflare Turnstile checks that
          you’re a person and may store a little data in your browser to do it, and the site keeps the ad tags from
          your link in your browser until you close the tab, so they go with your entry or enquiry. Your answers to
          the contact form and the giveaway entry form are kept the same way, in that tab only, so a reload doesn’t
          lose them: they’re removed once you send. Contact form answers don’t leave your browser until then; giveaway
          answers are also saved as you go, as described above. None of this is used for advertising.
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
        <li>
          To run the giveaway: to confirm your entry, judge it and contact the winner, and to help you finish an entry
          you started.
        </li>
        <li>
          To email giveaway entrants about websites and offers, but only if they ticked the marketing box. You can
          unsubscribe from those emails at any time.
        </li>
        <li>
          We don’t sell personal information. To measure our ads, we share giveaway entrants’ email address, mobile
          number and name with Meta in hashed (scrambled) form, along with the IP address and browser details the
          entry came from.
        </li>
      </ul>
    ),
  },
  {
    title: 'Our Gmail integration',
    body: (
      <>
        <p>
          We run our outreach with our own tool, Sellbird, which connects to our own Gmail account ({mail}) through
          Google’s API. It isn’t offered to anyone else, and it never accesses anyone else’s Google account.
        </p>
        <ul>
          <li>
            <strong>What it accesses:</strong> messages in our own mailbox, mainly replies to our outreach and the
            emails we send.
          </li>
          <li>
            <strong>Why:</strong> to send emails we’ve approved, to notice replies and requests to stop, and to keep
            our outreach records accurate.
          </li>
          <li>
            <strong>Where it goes:</strong> it’s stored on our own computer. To sort replies and help draft
            responses, the text of a reply may be processed by Anthropic’s Claude AI service.
          </li>
          <li>
            <strong>Sharing:</strong> we don’t sell this data, use it for advertising, or let anyone read it except
            where needed for these purposes, for security, or to comply with the law.
          </li>
        </ul>
        <p>
          Hargrave Labs' use and transfer of information received from Google APIs adheres to the{' '}
          <TextLink inline href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </TextLink>
          , including the Limited Use requirements.
        </p>
      </>
    ),
  },
  {
    title: 'Who we share it with',
    body: (
      <p>
        The service providers that run these things for us: Web3Forms (emailing us contact form enquiries),
        Supabase (client portal, and our CRM’s encrypted backups), Cloudflare (hosting,{' '}
        {webAnalyticsOn ? 'visitor analytics ' : ''}and the spam check on our forms), Google (Gmail), Twilio (texts and calls for our clients) and Anthropic (AI
        processing of outreach replies). We also share giveaway entrants’ email address, mobile number and name
        with Meta, in hashed (scrambled) form, to measure our ads. Some of them store data outside Australia,
        including in the United States.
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
        <li>Outreach contact details: while they’re relevant to our outreach.</li>
        <li>Customer numbers and texts we handle for a client: while we provide that service to them.</li>
        <li>
          Giveaway entries: for 12 months after the giveaway ends, or for longer if you become a client.
        </li>
        <li>Marketing consent from the giveaway: until you unsubscribe.</li>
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
          To see what we hold about you, or to have it corrected or deleted, email {mail}. We’ll reply within 30
          days.
        </li>
        <li>To stop hearing from us, reply to any of our emails and tell us. We won’t email you again.</li>
        <li>
          If you’re not happy with our response, you can complain to the Office of the Australian Information
          Commissioner at{' '}
          <TextLink inline href="https://www.oaic.gov.au">
            oaic.gov.au
          </TextLink>
          .
        </li>
      </ul>
    ),
  },
  {
    title: 'Changes to this policy',
    body: <p>If anything changes, we’ll update this page and the date at the top.</p>,
  },
];

export default function Privacy() {
  useEffect(() => {
    const previous = document.title;
    document.title = `Privacy policy | ${siteConfig.name}`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        <div className="mx-4 pt-36 pb-16 lg:pt-40 lg:pb-20">
          <Container>
            <header className="max-w-[70ch]">
              <PageHeading>Privacy policy</PageHeading>
              <p className="mt-5 text-sm text-zinc-500">Last updated {LAST_UPDATED}</p>
              <Lead className="mt-8 max-w-[62ch]">
                {siteConfig.name} is a web design and AI automation studio based in Australia.
                This policy explains what personal information we collect, why, and what we do with it. Questions go to{' '}
                {mail} or{' '}
                <TextLink inline href={`tel:${siteConfig.phoneHref}`} className="whitespace-nowrap">
                  {siteConfig.phone}
                </TextLink>
                .
              </Lead>
            </header>

            {/* The policy as a ledger: each heading beside its text, split by hairline rules. */}
            <div className="mt-16 lg:mt-20">
              {sections.map((section) => (
                <section
                  key={section.title}
                  className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-zinc-200 py-10 lg:grid-cols-12 lg:py-14"
                >
                  <Subheading as="h2" className="lg:col-span-4">
                    {section.title}
                  </Subheading>
                  <div className="max-w-[60ch] space-y-4 text-base leading-relaxed text-pretty text-zinc-600 marker:text-zinc-500 lg:col-span-7 lg:col-start-6 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-3 [&_ul]:pl-5">
                    {section.body}
                  </div>
                </section>
              ))}
            </div>
          </Container>
        </div>
      </main>

      <Footer />
    </div>
  );
}
