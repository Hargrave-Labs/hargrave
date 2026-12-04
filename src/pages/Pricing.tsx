import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { useGSAP } from '../hooks/useGSAP';
import { Container } from '../components/ui/Container';
import { HLMark } from '../components/ui/HLMark';
import { PageHead } from '../components/PageHead';
import { CurrentYear } from '../components/CurrentYear';
import { SITE_URL, siteConfig } from '../config/site';
import { cn } from '../lib/utils';
import { CHANGE_HOURS, NOTICE_DAYS, TERM_MONTHS, aud, extras, included, keepSiteCost, plans, type Plan } from '../data/pricing';

// /pricing answers the questions a tradie asks about price, in the order they ask them,
// each with the real number. Ruled lists, no cards; prices in the home hero's serif.

const PATH = '/pricing';
const DESCRIPTION = `Websites for tradies and small businesses across Australia: $0 upfront, then ${aud(plans[0].price)} a month, or ${aud(plans[1].price)} with service pages. No GST, no lock-in, yours after ${TERM_MONTHS} payments.`;
const serif = "'Instrument Serif', 'Times New Roman', Georgia, serif";
const lowest = Math.min(...plans.map((plan) => plan.price));
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500';

const pricingJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Website design for tradies and small businesses',
  serviceType: 'Website design and development',
  description: DESCRIPTION,
  areaServed: { '@type': 'Country', name: 'Australia' },
  provider: { '@id': `${SITE_URL}/#organization` },
  offers: plans.map((plan) => ({
    '@type': 'Offer',
    name: plan.name,
    description: plan.summary,
    url: `${SITE_URL}${PATH}`,
    price: plan.price,
    priceCurrency: 'AUD',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: plan.price,
      priceCurrency: 'AUD',
      unitCode: 'MON',
      unitText: 'month',
    },
  })),
};

const questionHeading = 'text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.035em] leading-[1.06] text-balance';

function PrimaryAction() {
  return (
    <a
      href="/contact"
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-zinc-900 px-7 text-sm font-medium text-white',
        'transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:-translate-y-px hover:bg-zinc-800 active:translate-y-0 active:scale-[0.98]',
        focusRing
      )}
    >
      Book a free 30-minute call
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
      </svg>
    </a>
  );
}

function TextLink({ href, children, dark = false }: { href: string; children: ReactNode; dark?: boolean }) {
  return (
    <a
      href={href}
      className={cn(
        'rounded-sm underline decoration-1 underline-offset-[5px] transition-colors duration-200',
        focusRing,
        dark ? 'text-white decoration-white/30 hover:decoration-white' : 'text-zinc-900 decoration-zinc-900/25 hover:decoration-zinc-900'
      )}
    >
      {children}
    </a>
  );
}

const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

/** Pick a plan and the payment you'd leave after; read what keeping the site costs.
 * The fill is #10b981, the core emerald of the home hero's aurora (AuroraShader cEmerald),
 * a step darker than the light accent; emerald-600 (#009966, the site's link hover) once owned. */
function OwnershipTrack() {
  const [planId, setPlanId] = useState<Plan['id']>(plans[0].id);
  const [monthsPaid, setMonthsPaid] = useState(4);
  const [hover, setHover] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const dragging = useRef(false);
  const barRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const rangeId = useId();
  const hintId = useId();
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  const owned = monthsPaid >= TERM_MONTHS;
  const cost = keepSiteCost(plan.price, monthsPaid);
  const left = TERM_MONTHS - monthsPaid;
  const enter = touched && !reduceMotion ? { opacity: 0, y: 8 } : false;

  const choose = (months: number) => {
    setMonthsPaid(months);
    setTouched(true);
  };
  const choosePlan = (id: Plan['id']) => {
    setPlanId(id);
    setTouched(true);
  };
  // The whole bar is the target: x maps to a payment, so a tap or a drag anywhere works.
  const monthAt = (clientX: number) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect) return monthsPaid;
    const months = Math.ceil(((clientX - rect.left) / rect.width) * TERM_MONTHS);
    return Math.min(TERM_MONTHS, Math.max(1, months));
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    choose(monthAt(e.clientX));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const months = monthAt(e.clientX);
    if (dragging.current) choose(months);
    else if (e.pointerType === 'mouse') setHover(months);
  };
  const endDrag = () => {
    dragging.current = false;
  };
  const onPlanKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = plans[(plans.findIndex((p) => p.id === planId) + 1) % plans.length];
    choosePlan(next.id);
    (e.currentTarget.querySelector(`[data-plan="${next.id}"]`) as HTMLElement | null)?.focus();
  };

  return (
    <div>
      <div role="radiogroup" aria-label="Plan" onKeyDown={onPlanKey} className="grid grid-cols-2 gap-1 rounded-2xl border border-zinc-300 p-1">
        {plans.map((p) => {
          const active = p.id === planId;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              data-plan={p.id}
              onClick={() => choosePlan(p.id)}
              className={cn(
                'min-h-14 rounded-xl px-4 py-2 text-left transition-colors duration-200',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500',
                active ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
              )}
            >
              <span className="block font-semibold tabular-nums">{aud(p.price)} a month</span>
              <span className={cn('block text-xs', active ? 'text-white/70' : 'text-zinc-500')}>
                {p.id === 'website' ? 'Website' : 'With service pages'}
              </span>
            </button>
          );
        })}
      </div>

      <label htmlFor={rangeId} className="mt-10 block font-medium">
        Payments made before you leave
      </label>
      <p id={hintId} className="mt-1 text-sm text-zinc-600">
        Tap or drag along the bar to the payment you&apos;d leave after.
      </p>

      <div className="relative mt-5 rounded-md has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-emerald-500">
        <div
          ref={barRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => setHover(null)}
          className="relative grid cursor-pointer touch-pan-y select-none grid-cols-12 gap-1"
          aria-hidden
        >
          {Array.from({ length: TERM_MONTHS }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-12 rounded-[3px] transition-colors duration-300 ease-[var(--ease-out)] motion-reduce:transition-none',
                i < monthsPaid
                  ? owned
                    ? 'bg-emerald-600'
                    : 'bg-[#10b981]'
                  : hover !== null && i < hover
                    ? 'bg-[#10b981]/20'
                    : 'bg-zinc-200'
              )}
            />
          ))}
          {/* The handle sits on the edge of the last payment made. */}
          <span
            className="pointer-events-none absolute top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-zinc-900 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.18)] transition-[left] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
            style={{ left: `calc(${(monthsPaid / TERM_MONTHS) * 100}% - ${monthsPaid === TERM_MONTHS ? 16 : 2}px)` }}
          />
        </div>
        <input
          id={rangeId}
          type="range"
          min={1}
          max={TERM_MONTHS}
          step={1}
          value={monthsPaid}
          onChange={(e) => choose(Number(e.target.value))}
          aria-describedby={hintId}
          aria-valuetext={`${monthsPaid} of ${TERM_MONTHS} payments`}
          className="sr-only"
        />
      </div>
      <div className="mt-3 flex justify-between text-xs text-zinc-500 tabular-nums">
        <span>1st payment</span>
        <span className={cn(owned && 'font-medium text-emerald-700')}>{ordinal(TERM_MONTHS)} payment: yours</span>
      </div>

      <div className="mt-10 border-t border-zinc-200 pt-8" aria-live="polite">
        <p className="text-sm text-zinc-600 tabular-nums">
          {owned
            ? `After ${TERM_MONTHS} payments on the ${aud(plan.price)} plan`
            : `Leave after your ${ordinal(monthsPaid)} payment on the ${aud(plan.price)} plan`}
        </p>
        <motion.p
          key={owned ? 'owned' : `${planId}-${monthsPaid}`}
          initial={enter}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className={cn('mt-2 text-[clamp(3rem,6vw,4.5rem)] leading-none tabular-nums', owned ? 'text-emerald-600' : 'text-zinc-900')}
          style={{ fontFamily: serif }}
        >
          {owned ? 'The site is yours' : aud(cost)}
        </motion.p>
        <p className="mt-4 max-w-[52ch] text-zinc-600 leading-relaxed text-pretty">
          {owned
            ? 'Stay on month to month for hosting and changes, or take it wherever you like.'
            : `That's the ${left} ${left === 1 ? 'month' : 'months'} left on your plan. Pay it and the site is yours to keep. Or give ${NOTICE_DAYS} days' notice, pay nothing more, and we take the site down.`}
        </p>
      </div>
    </div>
  );
}

export default function Pricing() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // The first screen settles into place once on load. It is never hidden: the prices the
  // prerender painted stay visible. Nothing below it moves with the scroll.
  useGSAP(() => {
    const page = pageRef.current;
    if (!page) return;
    gsap.from(page.querySelectorAll('.pr-in'), { y: 14, duration: 0.9, stagger: 0.06, ease: 'expo.out' });
  }, [], pageRef);

  return (
    <div
      ref={pageRef}
      className="min-h-screen flex flex-col bg-surface text-zinc-900 selection:bg-emerald-200 selection:text-emerald-950"
    >
      <PageHead
        path={PATH}
        title={`Website Pricing: $0 Upfront, From ${aud(lowest)} a Month | Hargrave Labs`}
        description={DESCRIPTION}
      />
      {/* Escape "<" so the JSON can never close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd).replace(/</g, '\\u003c') }}
      />

      <header className="mx-4">
        <Container className="flex items-center justify-between gap-6 pt-10 pb-6">
          <a href="/" className={cn('inline-flex items-center gap-2 rounded-sm text-lg font-semibold tracking-[-0.03em]', focusRing)}>
            <HLMark className="h-[0.95em]" />
            {siteConfig.name}
          </a>
          <a
            href={`tel:${siteConfig.phoneHref}`}
            className={cn('inline-flex min-h-11 items-center rounded-sm text-sm text-zinc-600 tabular-nums transition-colors hover:text-zinc-900', focusRing)}
          >
            {siteConfig.phone}
          </a>
        </Container>
      </header>

      <main className="flex-1">
        {/* How much is it? */}
        <section className="mx-4 pt-10 pb-20 lg:pt-16 lg:pb-28">
          <Container>
            <h1 className="pr-in max-w-[16ch] text-[clamp(2.5rem,5.5vw,4.25rem)] font-semibold tracking-[-0.04em] leading-[1.02] text-balance">
              Websites for tradies, from {aud(lowest)} a month
            </h1>
            <p className="pr-in mt-6 max-w-[58ch] text-lg text-zinc-600 leading-relaxed text-pretty">
              Two plans, both $0 upfront. There&apos;s no GST to add, you can leave with {NOTICE_DAYS} days&apos; notice,
              and after {TERM_MONTHS} payments the site is yours.
            </p>

            <ul className="mt-14 lg:mt-16 border-b border-zinc-300/80">
              {plans.map((plan) => (
                <li
                  key={plan.id}
                  className="pr-in grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-t border-zinc-300/80 py-7 lg:py-9"
                >
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-balance">{plan.name}</h2>
                  <p className="row-span-2 text-right">
                    <span
                      className="block text-[clamp(3.5rem,8vw,6rem)] leading-[0.85] tracking-[-0.01em] tabular-nums"
                      style={{ fontFamily: serif }}
                    >
                      {aud(plan.price)}
                    </span>
                    <span className="mt-2 block text-sm text-zinc-500">a month</span>
                  </p>
                  <p className="max-w-[52ch] text-zinc-600 leading-relaxed text-pretty">{plan.summary}</p>
                </li>
              ))}
            </ul>

            <div className="pr-in mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
              <PrimaryAction />
              <p className="text-sm text-zinc-600">
                Or ring <TextLink href={`tel:${siteConfig.phoneHref}`}>{siteConfig.phone}</TextLink>
              </p>
            </div>
          </Container>
        </section>

        {/* What do I get? Heading over a full-width ruled list. */}
        <section className="mx-4 border-t border-zinc-200 pt-20 pb-24 lg:pt-28 lg:pb-32">
          <Container>
            <h2 className={questionHeading}>What do I get for {aud(lowest)} a month?</h2>
            <p className="mt-5 max-w-[56ch] text-lg text-zinc-600 leading-relaxed text-pretty">
              All of this. The {aud(plans[1].price)} plan adds its own page for each of your main services and up to{' '}
              {CHANGE_HOURS} hour of changes a month, done for you.
            </p>
            <dl className="mt-12 grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
              {included.map((item) => (
                <div key={item.name} className="border-t border-zinc-300/80 py-6">
                  <dt className="font-medium tracking-[-0.01em]">{item.name}</dt>
                  <dd className="mt-1.5 text-zinc-600 leading-relaxed text-pretty">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        {/* What costs extra? The one dark band, kept short. */}
        <section className="mx-4 rounded-[2.5rem] bg-[#0a0b0a] py-16 text-white lg:py-20" style={{ colorScheme: 'dark' }}>
          <Container>
            <div className="flex flex-col gap-x-12 gap-y-4 lg:flex-row lg:items-end lg:justify-between">
              <h2 className={cn(questionHeading, 'text-white')}>What costs extra?</h2>
              <p className="max-w-[40ch] text-white/65 leading-relaxed text-pretty">
                These are quoted on top of a plan, in writing, before any work starts.
              </p>
            </div>
            <ul className="mt-10 grid grid-cols-1 gap-x-12 lg:mt-12 lg:grid-cols-2">
              {extras.map((item) => (
                <li key={item.name} className="border-t border-white/15 py-6">
                  <h3 className="text-lg font-medium text-white tracking-[-0.015em] leading-snug">
                    {item.href ? (
                      <TextLink href={item.href} dark>
                        {item.name}
                      </TextLink>
                    ) : (
                      item.name
                    )}
                  </h3>
                  <p className="mt-1.5 max-w-[56ch] text-white/65 leading-relaxed text-pretty">{item.detail}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* What if I want to leave? The page's one interactive moment. */}
        <section className="mx-4 py-28 lg:py-36">
          <Container className="grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className={questionHeading}>What if I want to leave?</h2>
              <p className="mt-5 max-w-[44ch] text-lg text-zinc-600 leading-relaxed text-pretty">
                There&apos;s no lock-in. Give {NOTICE_DAYS} days&apos; notice whenever you like. Leave inside the first{' '}
                {TERM_MONTHS} months and you can keep the site by paying the months left; otherwise we take it down.
              </p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <OwnershipTrack />
            </div>
          </Container>
        </section>

        {/* Close */}
        <section className="mx-4 border-t border-zinc-200 pt-24 pb-28 lg:pt-28 lg:pb-32">
          <Container>
            <h2 className="max-w-[18ch] text-[clamp(2.5rem,5.5vw,4.25rem)] font-semibold tracking-[-0.04em] leading-[1.02] text-balance">
              Start with a free 30-minute call
            </h2>
            <p className="mt-6 max-w-[56ch] text-lg text-zinc-600 leading-relaxed text-pretty">
              You tell us how customers find you. We tell you what we&apos;d build and which plan suits it. There&apos;s no
              obligation to go ahead.
            </p>
            <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
              <PrimaryAction />
              <p className="text-sm text-zinc-600">
                Or email <TextLink href={`mailto:${siteConfig.email}`}>{siteConfig.email}</TextLink>
              </p>
            </div>
          </Container>
        </section>
      </main>

      <footer className="mx-4 border-t border-zinc-200">
        <Container className="flex flex-col gap-4 py-10 text-sm text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
            {[
              { href: '/', label: 'Home' },
              { href: '/#portfolio', label: 'Our work' },
              { href: '/services/websites', label: 'Websites' },
              { href: '/services/ai-automation', label: 'AI automation' },
              { href: '/contact', label: 'Contact' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={cn('inline-flex min-h-11 items-center rounded-sm transition-colors hover:text-zinc-900', focusRing)}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <p className="text-xs text-zinc-500">
            &copy; <CurrentYear /> {siteConfig.name}
          </p>
        </Container>
      </footer>
    </div>
  );
}
