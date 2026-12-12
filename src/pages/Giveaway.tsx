import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Countdown } from '../components/giveaway/Countdown';
import { EntryForm } from '../components/giveaway/EntryForm';
import { LiquidType } from '../components/giveaway/LiquidType';
import { MarqueeRow } from '../components/giveaway/MarqueeRow';
import { SiteBuildMockup } from '../components/giveaway/SiteBuildMockup';
import { Action } from '../components/ui/Action';
import { AuroraShader } from '../components/ui/AuroraShader';
import { Container } from '../components/ui/Container';
import { GrainOverlay } from '../components/ui/GrainOverlay';
import { HERO_SCRIM } from '../components/ui/heroScrim';
import { IconTile } from '../components/ui/IconTile';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Eyebrow, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { mutedTones, panelTones, ruleTones } from '../components/ui/system';
import { GIVEAWAY_CLOSES_AT, GIVEAWAY_WINNER_DATE, giveawayClosed } from '../config/giveaway';
import { useGSAP } from '../hooks/useGSAP';
import { captureTracking } from '../lib/giveaway';
import { cn, isPlainClick, prefersReducedMotion, scrollToSection } from '../lib/utils';

gsap.registerPlugin(ScrollTrigger);

const ICONS = {
  check: 'M5 13l4 4L19 7',
};

/** The prize, as the three things the winner gets. The words are the terms' own. */
const PRIZE = {
  site: 'A custom website of up to 5 pages, designed and built by Hargrave Labs, with the $500 setup fee covered.',
  months: 'The first 3 months of the $99/month plan free, with hosting and everything else in the plan included.',
  phone: 'Built for phones first, fast to load, and set up so customers can call, quote or book.',
};

/** The moving row under the hero: the prize in short. */
const PRIZE_WORDS = [
  'A custom website',
  'Up to 5 pages',
  '$500 setup covered',
  '3 months free',
  'Hosting included',
  'Built for phones first',
  'Fast to load',
  'Call, quote or book',
] as const;

const STEPS = [
  { when: 'Until 23 Dec', text: 'Enter by Wednesday 23 December. It takes about a minute.' },
  { when: 'Judging', text: 'We read every entry and pick the business where a new site will make the biggest difference.' },
  { when: '25 Dec', text: 'We announce the winner on Christmas Day and start building in January.' },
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

/** A link to a section of this page: scrolls there (smoothly unless reduced motion) and moves focus. */
function onSectionClick(hash: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(e)) return;
    if (scrollToSection(hash)) e.preventDefault();
  };
}

/** The magnetic pull of the hero's pill, as on the home page: up to 6px toward a fine pointer. */
function useMagnetic(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    const move = (e: globalThis.MouseEvent) => {
      const r = el.getBoundingClientRect();
      xTo(gsap.utils.clamp(-6, 6, (e.clientX - (r.left + r.width / 2)) * 0.4));
      yTo(gsap.utils.clamp(-6, 6, (e.clientY - (r.top + r.height / 2)) * 0.4));
    };
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => {
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
    };
  }, [ref]);
}

export default function Giveaway() {
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const formRegion = useRef<HTMLDivElement>(null);
  const { closed, focusNotice, markClosed } = useClosed(formRegion);
  const [enteredEmail, setEnteredEmail] = useState<string | null>(null);
  const prizeId = useId();
  const stepsId = useId();
  const statementId = useId();
  const formId = useId();
  const questionsId = useId();

  usePageHead(closed);
  useMagnetic(cta);

  // The ad tags in the link they arrived on, kept for the visit.
  useEffect(() => {
    captureTracking();
  }, []);

  const entered = enteredEmail !== null;
  const open = !closed && !entered;

  // The hero arrives once: the headline rises line by line from behind its mask, then the
  // rest follows. The prize picture builds itself alongside (SiteBuildMockup).
  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.from('.gw-eyebrow', { y: 10, opacity: 0, duration: 0.5 })
        .from('.gw-line', { yPercent: 110, duration: 0.95, ease: 'expo.out', stagger: 0.08 }, '-=0.25')
        .from('.gw-sub', { y: 14, opacity: 0, duration: 0.5 }, '-=0.45')
        .from('.gw-cta', { y: 10, opacity: 0, duration: 0.45 }, '-=0.3')
        .from('.gw-count > div > *', { y: 14, opacity: 0, duration: 0.45, stagger: 0.06 }, '<0.05');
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

      const pages = root.current?.querySelector('.pv-pages');
      if (pages) {
        gsap.from(pages.querySelectorAll('.pv-page'), {
          x: 0,
          rotation: 0,
          duration: 1,
          stagger: 0.06,
          ease: 'expo.out',
          scrollTrigger: { trigger: pages, start: 'top 90%', once: true },
        });
      }

      const months = root.current?.querySelector('.pv-months');
      if (months) {
        gsap.fromTo(
          months.querySelectorAll('.pv-fill'),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.6, stagger: 0.28, ease: 'power2.inOut', scrollTrigger: { trigger: months, start: 'top 90%', once: true } }
        );
      }

      const actions = root.current?.querySelector('.pv-actions');
      if (actions) {
        gsap.from(actions.querySelectorAll('.pv-action'), {
          y: 12,
          scale: 0.9,
          opacity: 0,
          duration: 0.55,
          stagger: 0.12,
          ease: 'expo.out',
          scrollTrigger: { trigger: actions, start: 'top 90%', once: true },
        });
      }

      const steps = root.current?.querySelector('.gw-steps');
      if (steps) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: steps, start: 'top 85%', once: true } });
        tl.fromTo(steps.querySelectorAll('.gw-track-fill'), { scale: 0 }, { scale: 1, duration: 1.8, ease: 'power2.inOut' }, 0);
        steps.querySelectorAll('.gw-step').forEach((step, i) => {
          tl.from(step.querySelector('.gw-node-lit'), { opacity: 0, scale: 0.6, duration: 0.5, ease: 'expo.out' }, i * 0.85);
        });
      }
    },
    [],
    root
  );

  return (
    <div ref={root} className="flex min-h-screen flex-col bg-surface">
      <Navbar />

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

          <Container className="relative z-10 flex flex-1 items-center px-8 pt-28 pb-14 sm:px-6 sm:pt-36 sm:pb-16 md:pt-40 lg:px-8 lg:pb-20">
            <div className="grid w-full grid-cols-1 items-center gap-x-10 gap-y-16 lg:grid-cols-12">
              {/* On phones the action follows the introduction, so it's on the first screen. */}
              <div className="flex flex-col sm:block lg:col-span-6">
                <Eyebrow tone="night" className="gw-eyebrow">
                  Christmas giveaway
                </Eyebrow>
                <h1
                  id="giveaway-heading"
                  aria-label="Win a new website for your business."
                  className="display-heading mt-4 text-[clamp(2.75rem,16.5vw,4.75rem)] text-bone sm:mt-5 sm:text-[3.6rem] lg:text-[clamp(3.4rem,5.4vw,5.75rem)]"
                >
                  <span className="hidden sm:block" aria-hidden="true">
                    <span className="block overflow-hidden pb-[0.06em]">
                      <span className="gw-line inline-block whitespace-nowrap">Win a new website</span>
                    </span>
                    <span className="block overflow-hidden pb-[0.06em]">
                      <span className="gw-line inline-block whitespace-nowrap">
                        for your business<span className="text-emerald-300/90">.</span>
                      </span>
                    </span>
                  </span>
                  <span className="sm:hidden" aria-hidden="true">
                    {['Win a new', 'website for', 'your business'].map((line, i) => (
                      <span key={line} className="block overflow-hidden pb-[0.06em]">
                        <span className="gw-line inline-block whitespace-nowrap">
                          {line}
                          {i === 2 && <span className="text-emerald-300/90">.</span>}
                        </span>
                      </span>
                    ))}
                  </span>
                </h1>

                <Lead tone="night" className="gw-sub mt-6 sm:mt-7 md:text-xl">
                  This Christmas we're giving one Australian business a new website, with the setup and first 3
                  months on us. Tell us about yours.
                </Lead>

                {!closed && (
                  <div className="gw-count mt-9 max-sm:order-2 max-sm:mt-12">
                    <Countdown to={GIVEAWAY_CLOSES_AT} />
                  </div>
                )}
                <p className={cn('gw-sub mt-5 text-base font-light max-sm:order-2', mutedTones.night)}>
                  {closed
                    ? 'Entries are closed. We announce the winner on Christmas Day.'
                    : 'Entries close Wednesday 23 December at 11:59pm AEDT. We announce the winner on Christmas Day.'}
                </p>

                {open && (
                  <div className="gw-cta mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 max-sm:order-1 max-sm:mt-8">
                    <Action ref={cta} href="#enter" tone="night" onClick={onSectionClick('#enter')}>
                      Enter the giveaway
                    </Action>
                    <TextLink href="#prize" tone="night" arrow onClick={onSectionClick('#prize')}>
                      See the prize
                    </TextLink>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6">
                <SiteBuildMockup />
              </div>
            </div>
          </Container>
        </section>

        {/* Paper: the prize in short, moving, then in full. */}
        <div className="mx-4 pt-16 lg:pt-20">
          <Container>
            <MarqueeRow
              items={PRIZE_WORDS}
              label="The prize in short"
              className="text-lg font-semibold tracking-[-0.03em] text-ink sm:text-3xl lg:text-[2.5rem]"
            />
          </Container>
        </div>

        <section id="prize" aria-labelledby={prizeId} className="mx-4 scroll-mt-28 py-20 lg:py-28">
          <Container>
            <div className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-12">
              <div data-reveal-group className="self-start lg:sticky lg:top-32 lg:col-span-4">
                <SectionHeading id={prizeId} data-reveal>
                  What the winner gets
                </SectionHeading>
                <Lead data-reveal className="mt-5">
                  Everything a business needs to be found, trusted and booked online.
                </Lead>
              </div>

              <div className="lg:col-span-8">
                <div data-reveal-group className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <article data-reveal className={cn(panelTones.paper, 'grid gap-8 p-6 sm:col-span-2 sm:grid-cols-2 sm:items-center lg:p-8')}>
                    <div>
                      <p className="flex items-baseline gap-3">
                        <span className="text-[5rem] leading-none font-semibold tracking-[-0.06em] text-ink tabular-nums sm:text-[6rem]">5</span>
                        <span className="text-base font-medium text-zinc-600">pages, custom built</span>
                      </p>
                      <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1 text-sm font-medium text-ink">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        $500 setup fee covered
                      </p>
                      <Body className="mt-5 max-w-[46ch] text-zinc-700">{PRIZE.site}</Body>
                    </div>
                    <PagesPicture />
                  </article>

                  <article data-reveal className={cn(panelTones.paper, 'flex flex-col p-6 lg:p-8')}>
                    <p className="flex items-baseline gap-3">
                      <span className="text-[5rem] leading-none font-semibold tracking-[-0.06em] text-ink tabular-nums sm:text-[6rem]">3</span>
                      <span className="text-base font-medium text-zinc-600">months free</span>
                    </p>
                    <MonthsPicture />
                    <Body className="mt-6 text-zinc-700">{PRIZE.months}</Body>
                  </article>

                  <article data-reveal className={cn(panelTones.paper, 'flex flex-col p-6 lg:p-8')}>
                    <PhonePicture />
                    <Subheading size="sm" className="mt-6">
                      Built for phones first
                    </Subheading>
                    <Body className="mt-2 text-zinc-700">{PRIZE.phone}</Body>
                  </article>
                </div>

                <p
                  className={cn('mt-8 max-w-[62ch] border-t pt-6 text-sm leading-relaxed font-light text-zinc-600', ruleTones.paper)}
                >
                  <span className="font-medium text-ink">Not included: </span>
                  Your domain name isn't part of the prize. After 3 months you can stay on the $99/month plan or
                  cancel, with no lock-in.
                </p>
              </div>
            </div>
          </Container>
        </section>

        {/* Night: how it works, as a line drawn through the three dates. */}
        <NightBand aria-labelledby={stepsId} glow={0.8} className="py-20 lg:py-28">
          <Container>
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 lg:grid-cols-12">
              <div data-reveal-group className="lg:col-span-4">
                <SectionHeading id={stepsId} tone="night" data-reveal>
                  How it works
                </SectionHeading>
              </div>
              <ol className="gw-steps relative grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8 lg:col-span-8">
                {/* The track: across on wider screens, down on phones. */}
                <span aria-hidden="true" className="absolute top-5 left-5 hidden h-px w-[calc(100%-2.5rem)] bg-white/10 sm:block">
                  <span className="gw-track-fill absolute inset-0 origin-left bg-emerald-400" />
                </span>
                <span aria-hidden="true" className="absolute top-5 left-5 h-[calc(100%-2.5rem)] w-px bg-white/10 sm:hidden">
                  <span className="gw-track-fill absolute inset-0 origin-top bg-emerald-400" />
                </span>
                {STEPS.map((step, i) => (
                  <li key={step.when} className="gw-step relative flex gap-5 sm:flex-col sm:gap-6">
                    <span className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-night text-sm font-semibold text-white/60 tabular-nums">
                      {i + 1}
                      <span
                        aria-hidden="true"
                        className="gw-node-lit absolute -inset-px flex items-center justify-center rounded-xl bg-emerald-400 text-sm font-semibold text-night"
                      >
                        {i + 1}
                      </span>
                    </span>
                    <div>
                      <p className="gw-step-text text-[11px] font-medium tracking-[0.2em] text-emerald-300 uppercase">{step.when}</p>
                      <Body tone="night" className="gw-step-text mt-3">
                        {step.text}
                      </Body>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Container>
        </NightBand>

        {/* Paper: the day it all comes to, set large. The type ripples under a fine pointer. */}
        <section aria-labelledby={statementId} className="mx-4 py-24 lg:py-36">
          <Container>
            <LiquidType
              id={statementId}
              className="max-w-[13ch] text-[clamp(3rem,9vw,9.5rem)] leading-[0.95] font-semibold tracking-[-0.05em] text-balance text-ink"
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
        <NightBand id="enter" aria-labelledby={formId} className="scroll-mt-4 py-20 lg:py-28">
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
                    <ul data-reveal className="mt-10 hidden space-y-4 lg:block">
                      {['Six short questions, one at a time', 'Check your answers before you send', 'Free to enter'].map((line) => (
                        <li key={line} className="flex items-center gap-3 text-base font-light text-white/65">
                          <IconTile path={ICONS.check} tone="night" className="size-8 rounded-lg text-emerald-300 [&_svg]:size-4" />
                          {line}
                        </li>
                      ))}
                    </ul>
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

/** Five pages fanned like cards: the site's five pages, a single stack that fans out as it comes into view. */
function PagesPicture() {
  return (
    <div aria-hidden="true" className="pv-pages relative mx-auto h-44 w-full max-w-[17rem] sm:h-48">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="absolute top-1/2 left-1/2 h-36 w-28 -translate-x-1/2 -translate-y-1/2 sm:h-40 sm:w-[7.5rem]"
          style={{ zIndex: 5 - Math.abs(i - 2) }}
        >
          <div
            className="pv-page size-full rounded-xl border border-zinc-200 bg-white p-2.5"
            style={{ transform: `translateX(${(i - 2) * 30}px) rotate(${(i - 2) * 5}deg)` }}
          >
            <span className="flex gap-1">
              {[0, 1, 2].map((d) => (
                <span key={d} className="size-1.5 rounded-full bg-zinc-300" />
              ))}
            </span>
            <span className="mt-3 block h-2 w-[80%] rounded-full bg-zinc-800" />
            <span className="mt-1.5 block h-2 w-[55%] rounded-full bg-zinc-800" />
            <span className="mt-3 block aspect-[4/3] rounded-md bg-zinc-100" />
            <span className="mt-2 block h-1.5 w-[70%] rounded-full bg-zinc-200" />
            {i === 2 && <span className="mt-2 block h-4 w-12 rounded-full bg-emerald-500" />}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Three months that fill in emerald, then the plan that follows. */
function MonthsPicture() {
  return (
    <div aria-hidden="true" className="pv-months mt-7">
      <div className="flex gap-1.5">
        {[1, 2, 3].map((m) => (
          <span key={m} className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
            <span className="pv-fill absolute inset-0 origin-left rounded-full bg-emerald-500" />
          </span>
        ))}
        <span className="h-2.5 flex-1 rounded-full border border-dashed border-zinc-300" />
      </div>
      <div className="mt-2.5 flex gap-1.5 text-xs text-zinc-500">
        {['Month 1', 'Month 2', 'Month 3'].map((label) => (
          <span key={label} className="flex-1">
            {label}
          </span>
        ))}
        <span className="flex-1">$99/month</span>
      </div>
    </div>
  );
}

/** A phone with the three things a customer does: call, quote, book. */
function PhonePicture() {
  return (
    <div aria-hidden="true" className="pv-actions flex items-end gap-4">
      <div className="w-24 shrink-0 rounded-[1.25rem] border border-zinc-200 bg-white p-1.5">
        <div className="space-y-1.5 rounded-[0.9rem] bg-zinc-50 p-2">
          <span className="mx-auto block h-0.5 w-6 rounded-full bg-zinc-300" />
          <span className="block h-1.5 w-[80%] rounded-full bg-zinc-800" />
          <span className="block h-1.5 w-[55%] rounded-full bg-zinc-800" />
          <span className="block aspect-[5/4] rounded-md bg-zinc-200" />
          <span className="block h-3 rounded-full bg-emerald-500" />
        </div>
      </div>
      <div className="flex flex-col gap-2 pb-1">
        {['Call', 'Quote', 'Book'].map((label, i) => (
          <span
            key={label}
            className={cn(
              'pv-action inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-sm font-medium',
              i === 2 ? 'bg-ink text-white' : 'border border-zinc-200 text-ink'
            )}
          >
            {label}
          </span>
        ))}
      </div>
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
