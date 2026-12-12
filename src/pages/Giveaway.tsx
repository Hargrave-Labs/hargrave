import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { EntryForm } from '../components/giveaway/EntryForm';
import { Action } from '../components/ui/Action';
import { Container } from '../components/ui/Container';
import { IconTile } from '../components/ui/IconTile';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Lead, PageHeading, SectionHeading, Subheading } from '../components/ui/Typography';
import { mutedTones, ruleTones } from '../components/ui/system';
import { GIVEAWAY_CLOSES_AT, GIVEAWAY_WINNER_DATE, giveawayClosed } from '../config/giveaway';
import { useGSAP } from '../hooks/useGSAP';
import { captureTracking } from '../lib/giveaway';
import { cn, isPlainClick, scrollToSection } from '../lib/utils';

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
  // A browser window: the site itself.
  site: 'M3 8.25V18a2.25 2.25 0 002.25 2.25h13.5A2.25 2.25 0 0021 18V8.25m-18 0V6a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 6v2.25m-18 0h18M5.25 6h.008v.008H5.25V6zM7.5 6h.008v.008H7.5V6zm2.25 0h.008v.008H9.75V6z',
  // A calendar: the months of the plan.
  months:
    'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
  // A phone: built for phones first.
  phone:
    'M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3',
  check: 'M5 13l4 4L19 7',
};

const PRIZE: { icon: string; text: string }[] = [
  {
    icon: ICONS.site,
    text: 'A custom website of up to 5 pages, designed and built by Hargrave Labs, with the $500 setup fee covered.',
  },
  {
    icon: ICONS.months,
    text: 'The first 3 months of the $99/month plan free, with hosting and everything else in the plan included.',
  },
  {
    icon: ICONS.phone,
    text: 'Built for phones first, fast to load, and set up so customers can call, quote or book.',
  },
];

const STEPS = [
  'Enter by Wednesday 23 December. It takes about a minute.',
  'We read every entry and pick the business where a new site will make the biggest difference.',
  'We announce the winner on Christmas Day and start building in January.',
];

const QUESTIONS: { q: string; a: ReactNode }[] = [
  { q: 'Who can enter?', a: "Businesses anywhere in Australia. You don't need an ABN. One entry per business." },
  { q: 'Does it cost anything?', a: 'No. Entering is free.' },
  {
    q: 'How do you pick the winner?',
    a: 'Hargrave judges every entry on how much a new website would help the business. The 25-word answer is optional and can lift your score.',
  },
  {
    q: "What if I don't win?",
    a: "Sign up to the $99/month plan by Sunday 28 February 2027 and we'll waive the $500 setup fee. That offer has a 9-month minimum term.",
  },
  {
    q: 'What happens to my details?',
    a: (
      <>
        We use them to run the giveaway. We'll only send you marketing emails if you tick the box. See our{' '}
        <TextLink inline href="/privacy">
          privacy policy
        </TextLink>
        .
      </>
    ),
  },
];

const PAGE_TITLE = 'Win a free website | Hargrave Labs';

/** Keeps the page title, and adds noindex once entries close; both are undone on leaving. */
function usePageHead(closed: boolean) {
  useEffect(() => {
    const previous = document.title;
    document.title = PAGE_TITLE;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    if (!closed) return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [closed]);
}

/**
 * True from GIVEAWAY_CLOSES_AT on, flipping on time if the page is open across it, or when
 * the endpoint says entries have closed. The closed notice takes focus only when it replaces
 * a form the visitor was using; on arrival it just sits there.
 */
function useClosed(formRegion: RefObject<HTMLElement | null>) {
  const [closed, setClosed] = useState(giveawayClosed);
  const [focusNotice, setFocusNotice] = useState(false);

  const markClosed = useCallback((takeFocus: boolean) => {
    setFocusNotice(takeFocus);
    setClosed(true);
  }, []);

  useEffect(() => {
    if (closed) return;
    const ms = GIVEAWAY_CLOSES_AT.getTime() - Date.now();
    // setTimeout can't wait past about 24.8 days; a page open that long checks again on send.
    if (ms > 2 ** 31 - 1) return;
    const timer = setTimeout(
      () => markClosed(Boolean(formRegion.current?.contains(document.activeElement))),
      Math.max(0, ms)
    );
    return () => clearTimeout(timer);
  }, [closed, markClosed, formRegion]);

  return { closed, focusNotice, markClosed };
}

/** The pill scrolls to the form (smoothly unless reduced motion) and moves focus there. */
function onEnterClick(e: MouseEvent<HTMLAnchorElement>) {
  if (!isPlainClick(e)) return;
  if (scrollToSection('#enter')) e.preventDefault();
}

export default function Giveaway() {
  const root = useRef<HTMLDivElement>(null);
  const formRegion = useRef<HTMLDivElement>(null);
  const { closed, focusNotice, markClosed } = useClosed(formRegion);
  const [enteredEmail, setEnteredEmail] = useState<string | null>(null);
  const prizeId = useId();
  const stepsId = useId();
  const formId = useId();
  const questionsId = useId();

  usePageHead(closed);

  // The ad tags in the link they arrived on, kept for the visit.
  useEffect(() => {
    captureTracking();
  }, []);

  // The Contact band's reveal on every group: rise 20px and fade in, staggered, once.
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        gsap.from(group.querySelectorAll('[data-reveal]'), {
          y: 20,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top 80%', once: true },
        });
      });
    },
    [],
    root
  );

  const entered = enteredEmail !== null;

  return (
    <div ref={root} className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        {/* Hero: the offer, the dates and the one action. */}
        <NightBand aria-labelledby="giveaway-heading" className="mt-4 pt-36 pb-16 md:pt-44 md:pb-24">
          <Container>
            <div data-reveal-group className="max-w-[44rem]">
              <PageHeading id="giveaway-heading" tone="night" data-reveal className="max-w-[14ch]">
                Win a new website for your business.
              </PageHeading>
              <Lead tone="night" data-reveal className="mt-6">
                This Christmas we're giving one Australian business a new website, with the setup and first 3
                months on us. Tell us about yours.
              </Lead>
              <p data-reveal className={cn('mt-5 text-base font-light', mutedTones.night)}>
                {closed ? (
                  <>Entries are closed. We announce the winner on Christmas Day.</>
                ) : (
                  <>
                    Entries close Wednesday 23 December at 11:59pm AEDT. We announce the winner on Christmas Day.
                  </>
                )}
              </p>
              {!closed && !entered && (
                <div data-reveal className="mt-10">
                  <Action href="#enter" tone="night" onClick={onEnterClick}>
                    Enter the giveaway
                  </Action>
                </div>
              )}
            </div>
          </Container>
        </NightBand>

        {/* Paper: what the winner gets, then how it works, as one ledger. */}
        <div className="mx-4 py-24 lg:py-32">
          <Container>
            <section
              aria-labelledby={prizeId}
              data-reveal-group
              className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-12"
            >
              <SectionHeading id={prizeId} data-reveal className="lg:col-span-4">
                What the winner gets
              </SectionHeading>
              <div className="lg:col-span-7 lg:col-start-6">
                <ul className="space-y-8">
                  {PRIZE.map((item) => (
                    <li key={item.icon} data-reveal className="flex items-start gap-5">
                      <IconTile path={item.icon} />
                      <Body className="max-w-[56ch] pt-2 text-zinc-700">{item.text}</Body>
                    </li>
                  ))}
                </ul>
                <p
                  data-reveal
                  className={cn('mt-10 max-w-[62ch] border-t pt-6 text-sm leading-relaxed font-light', ruleTones.paper, 'text-zinc-600')}
                >
                  <span className="font-medium text-ink">Not included: </span>
                  Your domain name isn't part of the prize. After 3 months you can stay on the $99/month plan or
                  cancel, with no lock-in.
                </p>
              </div>
            </section>

            <section
              aria-labelledby={stepsId}
              data-reveal-group
              className={cn('mt-20 grid grid-cols-1 gap-x-8 gap-y-10 border-t pt-20 lg:mt-28 lg:grid-cols-12 lg:pt-28', ruleTones.paper)}
            >
              <SectionHeading id={stepsId} data-reveal className="lg:col-span-4">
                How it works
              </SectionHeading>
              <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
                {STEPS.map((step, i) => (
                  <li key={step} data-reveal className="flex flex-col gap-4">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-ink tabular-nums"
                    >
                      {i + 1}
                    </span>
                    <Body className="text-zinc-700">{step}</Body>
                  </li>
                ))}
              </ol>
            </section>
          </Container>
        </div>

        {/* Night: the entry form, laid out like the Contact band. Once it's sent or entries
            close, the outcome takes the band on its own: the invitation beside it no longer holds. */}
        <NightBand id="enter" aria-labelledby={formId} className="py-20 lg:py-28">
          <Container>
            <div data-reveal-group className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-24">
              {entered ? (
                <Outcome id={formId} icon={ICONS.check} heading="You're in." takeFocus>
                  Your entry is in under <span className="font-medium text-bone">{enteredEmail}</span>.
                  We'll announce the winner on {GIVEAWAY_WINNER_DATE}.
                </Outcome>
              ) : closed ? (
                <div data-reveal>
                  <Outcome id={formId} heading="Entries are closed." takeFocus={focusNotice}>
                    We'll announce the winner on {GIVEAWAY_WINNER_DATE}.
                  </Outcome>
                </div>
              ) : (
                <>
                  <div>
                    <SectionHeading id={formId} tone="night" data-reveal>
                      Enter the giveaway
                    </SectionHeading>
                    <Lead tone="night" data-reveal className="mt-5">
                      Takes about a minute. One entry per business.
                    </Lead>
                  </div>
                  <div ref={formRegion} data-reveal>
                    <EntryForm onClosed={markClosed} onEntered={setEnteredEmail} />
                  </div>
                </>
              )}
            </div>
          </Container>
        </NightBand>

        {/* Paper: the questions people ask, and the full terms. */}
        <section aria-labelledby={questionsId} className="mx-4 py-24 lg:py-32">
          <Container>
            <div data-reveal-group className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-12">
              <SectionHeading id={questionsId} data-reveal className="lg:col-span-4">
                Questions
              </SectionHeading>
              <div className="lg:col-span-7 lg:col-start-6">
                <dl className={cn('divide-y border-y', ruleTones.paper, 'divide-zinc-200')}>
                  {QUESTIONS.map((item) => (
                    <div key={item.q} data-reveal className="py-6">
                      <dt>
                        <Subheading as="p" size="sm">
                          {item.q}
                        </Subheading>
                      </dt>
                      <dd className="mt-2 max-w-[62ch] text-base leading-relaxed font-light text-zinc-600">{item.a}</dd>
                    </div>
                  ))}
                </dl>
                <div data-reveal className="mt-6">
                  <TextLink href="/giveaway/terms" arrow>
                    Full giveaway terms
                  </TextLink>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/**
 * The band once the form is done: the confirmation or the closed notice, with its heading as
 * the band's heading. With takeFocus it takes keyboard focus as it replaces the form, so a
 * screen reader reads it out.
 */
function Outcome({
  id,
  icon,
  heading,
  takeFocus = false,
  children,
}: {
  id: string;
  icon?: string;
  heading: string;
  takeFocus?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (takeFocus) ref.current?.focus();
    // Only as it first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div role="status" className="flex flex-col items-start animate-[fadeIn_500ms_var(--ease-out)_both]">
      {icon && <IconTile path={icon} tone="night" className="mb-6 text-emerald-300" />}
      <SectionHeading ref={ref} id={id} tabIndex={-1} tone="night" className="outline-none">
        {heading}
      </SectionHeading>
      <Body tone="night" className="mt-5 max-w-[48ch]">
        {children}
      </Body>
    </div>
  );
}
