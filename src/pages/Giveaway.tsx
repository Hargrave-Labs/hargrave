import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Countdown } from '../components/giveaway/Countdown';
import { EntryForm, type EntryFormHandle } from '../components/giveaway/EntryForm';
import { GiftRibbon } from '../components/giveaway/GiftRibbon';
import { PrizeBuild } from '../components/giveaway/PrizeBuild';
import { StickyEnterBar } from '../components/giveaway/StickyEnterBar';
import { LiquidType } from '../components/ui/LiquidType';
import { SiteBuildMockup } from '../components/giveaway/SiteBuildMockup';
import { Action } from '../components/ui/Action';
import Portfolio from '../sections/Portfolio';
import { AuroraShader } from '../components/ui/AuroraShader';
import { Container } from '../components/ui/Container';
import { GrainOverlay } from '../components/ui/GrainOverlay';
import { HERO_SCRIM } from '../components/ui/heroScrim';
import { IconTile } from '../components/ui/IconTile';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { mutedTones, ruleTones } from '../components/ui/system';
import { GIVEAWAY_CLOSES_AT, GIVEAWAY_WINNER_DATE, giveawayClosed } from '../config/giveaway';
import { giveawayNavLinks } from '../config/site';
import { useGSAP } from '../hooks/useGSAP';
import { captureTracking } from '../lib/giveaway';
import { cn, isPlainClick, prefersReducedMotion, scrollToSection } from '../lib/utils';

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
  check: 'M5 13l4 4L19 7',
};

const STEPS = [
  { when: 'Until 23 Dec', text: 'Enter by Wednesday 23 December. It takes about a minute.' },
  { when: 'Judging', text: 'We read every entry and pick the business where a new site will make the biggest difference.' },
  { when: '25 Dec', text: 'We announce the winner on Christmas Day and start building in January.' },
];

const QUESTIONS: { q: string; a: ReactNode }[] = [
  { q: 'Who can enter?', a: 'Businesses anywhere in Australia. One entry per business.' },
  { q: 'Does it cost anything?', a: 'No. Entering is free.' },
  {
    q: 'How do you pick the winner?',
    a: 'Hargrave judges every entry on how much a new website would help the business. The 25-word answer is optional and can lift your score.',
  },
  {
    q: "What if I don’t win?",
    a: "Sign up to the $99/month plan by Sunday 28 February 2027 and we’ll waive the $500 setup fee. That offer has a 9-month minimum term.",
  },
  {
    q: 'What happens to my details?',
    a: (
      <>
        We use them to run the giveaway. We’ll only send you marketing emails if you tick the box. See our{' '}
        <TextLink inline href="/privacy">
          privacy policy
        </TextLink>
        .
      </>
    ),
  },
];

const PAGE_TITLE = 'Win a free website for your business, worth $797 | Hargrave Labs';

const HEADLINE = 'Win a free website for your business, worth $797';

/** The nav's pill while entries are open: straight to the form. */
const ENTER_ACTION = { label: 'Enter the giveaway', href: '#enter' };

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

/** A link to a section of this page: scrolls there (smoothly unless reduced motion) and moves focus. */
function onSectionClick(hash: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(e)) return;
    if (scrollToSection(hash)) e.preventDefault();
  };
}

export default function Giveaway() {
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const form = useRef<EntryFormHandle>(null);
  // The business name, the form's first question: the prize picture shows it as it's typed.
  const [businessName, setBusinessName] = useState('');
  const formRegion = useRef<HTMLDivElement>(null);
  const formBand = useRef<HTMLElement>(null);
  const heroAction = useRef<HTMLDivElement>(null);
  const { closed, focusNotice, markClosed } = useClosed(formRegion);
  const [enteredEmail, setEnteredEmail] = useState<string | null>(null);
  const prizeId = useId();
  const stepsId = useId();
  const statementId = useId();
  const formId = useId();
  const questionsId = useId();

  usePageHead(closed);

  // The ad tags in the link they arrived on, kept for the visit.
  useEffect(() => {
    captureTracking();
  }, []);

  const entered = enteredEmail !== null;
  const open = !closed && !entered;

  // "Enter free" (the hero's and the phone bar's): focus goes to the form's question first, in
  // the tap itself so a phone opens its keyboard, then the page glides to the form.
  const enterFree = useCallback(() => {
    form.current?.begin();
    formRegion.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }, []);

  // The hero arrives once: the headline rises line by line from behind its mask, then the
  // rest follows. The prize picture builds itself alongside (SiteBuildMockup).
  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.from('.gw-line', { yPercent: 110, duration: 0.95, ease: 'expo.out', stagger: 0.08 })
        .from('.gw-sub', { y: 14, opacity: 0, duration: 0.5 }, '-=0.45')
        .from('.gw-count > div > *', { y: 14, opacity: 0, duration: 0.45, stagger: 0.06 }, '-=0.3')
        .from('.gw-cta', { y: 10, opacity: 0, duration: 0.45 }, '-=0.25')
        // The ribbon's bow draws itself in, last and slowly, once the rest has arrived.
        .from('.gw-bow', { strokeDashoffset: 1, duration: 1.6, ease: 'power1.inOut', stagger: 0.12 }, '-=0.1');
    },
    [],
    hero
  );

  // Below the hero nothing waits hidden: a section is there as soon as it enters the screen, and
  // only rises a few pixels into place. The pictures in the prize cards and the line through the
  // steps play as they come into view, from a state that already reads (a stack, an empty track).
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        gsap.from(group.querySelectorAll('[data-reveal]'), {
          y: 24,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top bottom', once: true },
        });
      });

      const steps = root.current?.querySelector('.gw-steps');
      if (steps) {
        // Each date lights up in turn and the line runs on to the next.
        const tl = gsap.timeline({ scrollTrigger: { trigger: steps, start: 'top 85%', once: true } });
        steps.querySelectorAll('.gw-step').forEach((step, i) => {
          tl.from(step.querySelector('.gw-node-lit'), { opacity: 0, scale: 0.4, duration: 0.45, ease: 'expo.out' }, i * 0.75);
          const link = step.querySelector('.gw-link-fill');
          if (link) tl.fromTo(link, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'power2.inOut' }, i * 0.75 + 0.15);
        });
      }
    },
    [],
    root
  );

  return (
    <div ref={root} className="flex min-h-screen flex-col bg-surface">
      <Navbar links={giveawayNavLinks} action={open ? ENTER_ACTION : undefined} />

      <main className="flex-1">
        {/* Hero: the offer, the time left and the one action, beside the prize building itself. */}
        <section
          ref={hero}
          aria-labelledby="giveaway-heading"
          data-ground="night"
          className="relative isolate mx-2 mt-2 flex min-h-[calc(100svh-1rem)] flex-col overflow-hidden rounded-[2rem] bg-night sm:mx-4 sm:mt-4 sm:min-h-[calc(100svh-2rem)] sm:rounded-[2.5rem]"
          style={{ colorScheme: 'dark' }}
        >
          <div className="absolute inset-0">
            <AuroraShader className="z-[1]" />
            <div className="absolute inset-0 z-[2]" style={{ background: HERO_SCRIM }} />
          </div>
          <GrainOverlay />
          {/* The Christmas cue: the gold ribbon and bow from the ad, tied on the card's corner. */}
          <GiftRibbon className="absolute right-0 bottom-0 z-[3] w-[7.5rem] opacity-60 sm:w-36 lg:w-44" />

          <Container className="hero-fit relative z-10 flex w-full flex-1 items-center px-8 sm:px-6 lg:px-8">
            <div className="grid w-full grid-cols-1 items-center gap-x-10 lg:grid-cols-12">
              {/* The whole hero fits the first screen: the headline and the gaps scale with the
                  screen’s height, and the written close date is for screen readers only (the countdown
                  shows it, and it’s written out again further down). */}
              <div className="lg:col-span-6">
                <h1 id="giveaway-heading" aria-label={HEADLINE} className="gw-title display-heading text-bone">
                  {/* Three lines from 640px, four on phones; the prize's value in Emerald Glow. */}
                  <span className="hidden sm:block" aria-hidden="true">
                    {['Win a free website', 'for your business,', 'worth $797'].map((line) => (
                      <HeadlineLine key={line} line={line} />
                    ))}
                  </span>
                  <span className="sm:hidden" aria-hidden="true">
                    {['Win a free', 'website for', 'your business,', 'worth $797'].map((line) => (
                      <HeadlineLine key={line} line={line} />
                    ))}
                  </span>
                </h1>

                <Lead tone="night" className="gw-sub hero-squeeze mt-[clamp(1rem,3svh,1.75rem)] max-w-[34ch] md:text-xl">
                  Free to enter, takes about a minute, winner picked on Christmas Day.
                </Lead>

                {!closed && (
                  <div className="gw-count mt-[clamp(1.25rem,4svh,2.25rem)]">
                    <Countdown to={GIVEAWAY_CLOSES_AT} />
                  </div>
                )}
                {/* The countdown says when entries close, and the dates follow further down, so the written
                    close date is for screen readers only (the countdown is hidden from them). */}
                {closed ? (
                  <p className={cn('gw-sub mt-[clamp(0.75rem,2svh,1.25rem)] text-base', mutedTones.night)}>
                    Entries are closed. We announce the winner on Christmas Day.
                  </p>
                ) : (
                  <p className="sr-only">Entries close Wednesday 23 December at 11:59pm AEDT. We announce the winner on Christmas Day.</p>
                )}

                {open && (
                  <div ref={heroAction} className="gw-cta mt-[clamp(1.25rem,4svh,2.25rem)]">
                    <Action tone="night" onClick={enterFree}>
                      Enter free
                    </Action>
                  </div>
                )}
              </div>

              {/* The picture of the prize, where it fits beside the text. */}
              <div className="hidden lg:col-span-6 lg:block">
                <div className="gw-mock mx-auto w-full">
                  <SiteBuildMockup name={businessName} />
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* Paper: the prize in full. */}
        <section id="prize" aria-labelledby={prizeId} className="mx-4 scroll-mt-28 py-20 lg:py-28">
          <Container>
            <PrizeBuild name={businessName} headingId={prizeId} />
          </Container>
        </section>

        {/* Night: how it works, as a line drawn through the three dates. */}
        <NightBand id="how" aria-labelledby={stepsId} glow={0.8} className="scroll-mt-4 py-20 lg:py-28">
          <Container>
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 lg:grid-cols-12">
              <div data-reveal-group className="lg:col-span-4">
                <SectionHeading id={stepsId} tone="night" data-reveal>
                  How it works
                </SectionHeading>
              </div>
              <ol className="gw-steps grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8 lg:col-span-8">
                {STEPS.map((step, i) => (
                  <li key={step.when} className="gw-step relative flex gap-5 sm:flex-col sm:gap-6">
                    {/* The line on to the next date: down on phones, across on wider screens. */}
                    {i < STEPS.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-[22px] -bottom-[46px] left-[6.5px] w-px bg-white/10 sm:top-[6.5px] sm:-right-[31px] sm:bottom-auto sm:left-[15px] sm:h-px sm:w-auto"
                      >
                        <span className="gw-link-fill absolute inset-0 origin-top bg-emerald-400 sm:origin-left" />
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className="relative mt-[7px] size-3.5 shrink-0 rounded-full border border-white/30 bg-night sm:mt-0"
                    >
                      <span className="gw-node-lit absolute -inset-px rounded-full bg-emerald-400" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold tracking-[-0.01em] text-bone sm:text-xl">{step.when}</h3>
                      <Body tone="night" className="mt-2">
                        {step.text}
                      </Body>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Container>
        </NightBand>

        {/* Paper, then night: the home page's portfolio as it is, so visitors see our work before the
            call to enter. Its clips download only as they come within a screen of view, not in the
            background, to keep the page light for phones arriving from ads. */}
        <Portfolio />

        {/* Paper: the day it all comes to, set large. The type ripples under a fine pointer. */}
        <section aria-labelledby={statementId} className="mx-4 py-24 lg:py-36">
          <Container>
            <LiquidType
              id={statementId}
              className="display-heading max-w-[9.6em] text-[clamp(2.5rem,0.75rem+7.6vw,8.25rem)] leading-[0.98] tracking-[-0.035em] text-ink"
            >
              Winner announced on Christmas Day<span className="text-emerald-600">.</span>
            </LiquidType>
            <div data-reveal-group className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
              <Lead data-reveal className="max-w-[40ch]">
                {closed
                  ? 'Entries are closed. Thank you to every business that entered.'
                  : 'Entries close Wednesday 23 December at 11:59pm AEDT. One entry per business.'}
              </Lead>
              {open && (
                <div data-reveal>
                  <Action href="#enter" onClick={onSectionClick('#enter')}>
                    Enter the giveaway
                  </Action>
                </div>
              )}
            </div>
          </Container>
        </section>

        {/* Night: the entry form. Once it's sent or entries close, the outcome takes the band
            on its own: the invitation beside it no longer holds. */}
        <NightBand ref={formBand} id="enter" aria-labelledby={formId} className="scroll-mt-4 py-20 lg:py-28">
          <Container>
            <div data-reveal-group className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-24">
              {entered ? (
                <>
                  <Outcome id={formId} icon={ICONS.check} heading={businessName.trim() ? `${businessName.trim()} is in.` : "You’re in."} takeFocus>
                    Your entry is in under <span className="font-medium text-bone">{enteredEmail}</span>.
                    We’ll announce the winner on {GIVEAWAY_WINNER_DATE}.
                  </Outcome>
                  <ShareGiveaway />
                </>
              ) : closed ? (
                <div data-reveal>
                  <Outcome id={formId} heading="Entries are closed." takeFocus={focusNotice}>
                    We’ll announce the winner on {GIVEAWAY_WINNER_DATE}.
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
                    <ul data-reveal className="mt-10 hidden space-y-4 lg:block">
                      {['Six short questions, one at a time', 'Check your answers before you send', 'Free to enter'].map((line) => (
                        <li key={line} className="flex items-center gap-3 text-base text-white/65">
                          <IconTile path={ICONS.check} tone="night" className="size-8 rounded-lg text-emerald-300 [&_svg]:size-4" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div ref={formRegion} data-reveal className="scroll-mt-24 lg:scroll-mt-32">
                    <EntryForm ref={form} onClosed={markClosed} onEntered={setEnteredEmail} businessName={businessName} onBusinessNameChange={setBusinessName} />
                  </div>
                </>
              )}
            </div>
          </Container>
        </NightBand>

        {/* Paper: the questions people ask, and the full terms. */}
        <section id="questions" aria-labelledby={questionsId} className="mx-4 scroll-mt-4 py-24 lg:py-32">
          <Container>
            <div data-reveal-group className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-12">
              <SectionHeading id={questionsId} data-reveal className="self-start lg:sticky lg:top-32 lg:col-span-4">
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
                      <dd className="mt-2 max-w-[62ch] text-base leading-relaxed text-zinc-600">{item.a}</dd>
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

      {open && (
        <>
          <StickyEnterBar heroAction={heroAction} formBand={formBand} onEnter={enterFree} />
          {/* Room under the footer, so the bar never covers its last line. */}
          <div aria-hidden="true" className="h-[calc(4.25rem+env(safe-area-inset-bottom))] sm:hidden" />
        </>
      )}
    </div>
  );
}

/** One line of the headline, rising from behind its mask; "$797" in Emerald Glow. */
function HeadlineLine({ line }: { line: string }) {
  const [before, value] = line.split('$797');
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <span className="gw-line inline-block [overflow-wrap:anywhere]">
        {before}
        {value !== undefined && <span className="text-emerald-300/90">$797</span>}
        {value}
      </span>
    </span>
  );
}

// Tagged so entries that came from a share show up as such in the CRM.
const SHARE_URL = 'https://hargravelabs.com/giveaway?utm_source=entrant&utm_medium=share';

/** After entering: pass the giveaway on, through the phone's share sheet or a copied link. */
function ShareGiveaway() {
  const [note, setNote] = useState('');
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: PAGE_TITLE, text: 'Hargrave Labs is giving an Australian business a new website for Christmas.', url: SHARE_URL });
      } catch {
        // They closed the share sheet.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      setNote('Link copied. Paste it anywhere.');
    } catch {
      setNote(`Copy this link: ${SHARE_URL}`);
    }
  };
  return (
    <div className="flex flex-col items-start justify-center animate-[fadeIn_500ms_var(--ease-out)_both]">
      <Subheading tone="night">Know a business that needs one?</Subheading>
      <Body tone="night" className="mt-3 max-w-[44ch]">
        Send them the link. It won’t change your chances, but it might make their Christmas.
      </Body>
      <div className="mt-6">
        <Action tone="night" onClick={share}>
          Share the giveaway
        </Action>
      </div>
      <p role="status" className={cn('mt-3 min-h-5 text-sm [overflow-wrap:anywhere]', mutedTones.night)}>
        {note}
      </p>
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
      <SectionHeading ref={ref} id={id} tabIndex={-1} tone="night" className="outline-none [overflow-wrap:anywhere]">
        {heading}
      </SectionHeading>
      <Body tone="night" className="mt-5 max-w-[48ch] [overflow-wrap:anywhere]">
        {children}
      </Body>
    </div>
  );
}
