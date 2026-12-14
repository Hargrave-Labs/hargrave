import { useEffect, type ReactNode } from 'react';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Container } from '../components/ui/Container';
import { TextLink } from '../components/ui/TextLink';
import { Lead, PageHeading } from '../components/ui/Typography';
import { siteConfig } from '../config/site';
import { captureTracking } from '../lib/giveaway';

// Section 7 of the rules doc, "Christmas giveaway: rules, prize and terms" (decided 12 Dec 2026).
// Change the wording there first, then here, so the two never drift.
const TERMS: { title: string; body: ReactNode }[] = [
  {
    title: 'Promoter',
    body: (
      <>
        Hargrave Labs,{' '}
        <TextLink inline href={`mailto:${siteConfig.email}`} className="[overflow-wrap:anywhere]">
          {siteConfig.email}
        </TextLink>
        .
      </>
    ),
  },
  {
    title: 'Eligibility',
    body: "Open to businesses based anywhere in Australia. No ABN is needed. The entrant must be an Australian resident aged 18 or over and authorised to enter for the business. Employees of the promoter and their immediate families can’t enter.",
  },
  {
    title: 'Entry period',
    body: "Opens Monday 14 December 2026, or the day the entry page goes live if that’s later, and closes 11:59pm AEDT on Wednesday 23 December 2026. Entries after close won’t be accepted.",
  },
  {
    title: 'How to enter',
    body: (
      <>
        Complete the form at <TextLink inline href="/giveaway">hargravelabs.com/giveaway</TextLink>. Answering the
        optional question in 25 words or fewer may improve an entry’s score. Entry is free and no purchase is
        needed. One entry per business.
      </>
    ),
  },
  {
    title: 'Winner chosen by judging, not chance',
    body: "There is no draw. The promoter personally reviews every entry and scores it on how much a new website would help the business, based on the details given, and on the optional answer if one is given. The judge’s decision is final, and no correspondence will be entered into.",
  },
  {
    title: 'Prize',
    body: "One Basic website setup plus the first 3 months of the $99/month plan, a total value of $797. The plan includes hosting and everything else in it. After 3 months, the winner may continue at $99/month or cancel, with no lock-in. The prize excludes the domain name, copywriting, photography, branding and any work beyond the Basic tier. It can’t be transferred or exchanged for cash.",
  },
  {
    title: 'Winner',
    body: "Notified by email and phone on Friday 25 December 2026 and announced on the promoter’s website and social media. If the winner doesn’t respond within 14 days, the promoter may choose the next-best entry.",
  },
  {
    title: 'Delivery',
    body: 'The winner agrees to supply content within 30 days and to let the promoter feature the finished site and the business name as a case study.',
  },
  {
    title: 'Non-winner offer',
    body: "Every eligible entrant who doesn’t win can have the $500 setup fee waived on the Basic plan if they sign up by Sunday 28 February 2027. The $99/month plan applies as normal, with a minimum term of 9 months. If the business cancels before the 9 months end, it pays $99 for each month left in the term. The $500 setup fee stays waived. One waiver per business, and it can’t be exchanged for cash.",
  },
  {
    title: 'Ineligible entries',
    body: 'The promoter may exclude entries that are offensive, copied, incomplete or made in breach of these terms.',
  },
  {
    title: 'Changes',
    body: "If something beyond the promoter’s control affects the giveaway, the promoter may change or cancel it, subject to any law that applies.",
  },
  {
    title: 'Liability',
    body: 'Nothing in these terms limits rights under the Australian Consumer Law.',
  },
  {
    title: 'Privacy',
    body: (
      <>
        See our <TextLink inline href="/privacy">privacy policy</TextLink>.
      </>
    ),
  },
];

export default function GiveawayTerms() {
  useEffect(() => {
    const previous = document.title;
    document.title = `Giveaway terms | ${siteConfig.name}`;
    window.scrollTo(0, 0);
    // Someone may land here first from an ad: keep the tags for the entry.
    captureTracking();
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
              <PageHeading>Giveaway terms</PageHeading>
              <Lead className="mt-8 max-w-[62ch]">
                The terms for the Hargrave Labs Christmas giveaway, where one Australian business wins a new
                website.{' '}
                <TextLink inline href="/giveaway">
                  Back to the giveaway
                </TextLink>
                .
              </Lead>
            </header>

            {/* The terms as a ledger, as the privacy policy: each numbered title beside its text, split by
                hairline rules. The numbers are text, so a clause can be quoted by number. */}
            <ol className="mt-16 lg:mt-20">
              {TERMS.map((term, i) => (
                <li
                  key={term.title}
                  className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-zinc-200 py-8 lg:grid-cols-12 lg:py-10"
                >
                  <h2 className="flex gap-3 text-base font-semibold tracking-[-0.005em] text-ink lg:col-span-4">
                    <span className="w-6 shrink-0 text-zinc-500 tabular-nums">{i + 1}.</span>
                    {term.title}
                  </h2>
                  <p className="max-w-[60ch] text-base leading-relaxed text-pretty text-zinc-600 lg:col-span-7 lg:col-start-6">
                    {term.body}
                  </p>
                </li>
              ))}
            </ol>
          </Container>
        </div>
      </main>

      <Footer />
    </div>
  );
}
