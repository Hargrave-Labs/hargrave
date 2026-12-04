import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { Container } from '../components/ui/Container';
import { GrainOverlay } from '../components/ui/GrainOverlay';
import { HLMark } from '../components/ui/HLMark';
import { PageHead } from '../components/PageHead';
import { CurrentYear } from '../components/CurrentYear';
import { FaqList } from '../sections/Faq';
import { SITE_URL, siteConfig } from '../config/site';
import { cn } from '../lib/utils';
import { faqs } from '../data/faq';
import { LAUNCH_OFFER, TERM_MONTHS, plans, termTotal, type Plan } from '../data/pricing';

gsap.registerPlugin(ScrollTrigger);

const PATH = '/pricing';
const DESCRIPTION =
  'Custom websites for tradies and small businesses across Australia: $0 upfront, then $79 a month, or $99 with a page for each service. Yours after 12 months.';

// The home hero's editorial serif, used here for the prices.
const serif = "'Instrument Serif', 'Times New Roman', Georgia, serif";

const pricingJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Website design for tradies and small businesses',
  serviceType: 'Website design and development',
  description: DESCRIPTION,
  areaServed: { '@type': 'Country', name: 'Australia' },
  provider: { '@id': `${SITE_URL}/#organization` },
  offers: plans
    .filter((plan): plan is Plan & { price: number } => plan.price !== null)
    .map((plan) => ({
      '@type': 'Offer',
      name: plan.name,
      description: plan.blurb,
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

const included: { title: string; desc: string; icon: string }[] = [
  {
    title: 'Custom design',
    desc: 'Designed around your business and brand, not a template.',
    icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z',
  },
  {
    title: 'Built for phones',
    desc: 'Pages that load fast on a phone, even on a worksite.',
    icon: 'M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3',
  },
  {
    title: 'Calls and quotes',
    desc: 'Click-to-call buttons and a quote form that lands on your phone.',
    icon: 'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z',
  },
  {
    title: 'Google Business Profile',
    desc: 'Set up properly with your job photos, as part of the build.',
    icon: 'M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z',
  },
  {
    title: 'Changes done for you',
    desc: "Text us what you want changed and it's done within 2 business days.",
    icon: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10',
  },
  {
    title: 'Search basics',
    desc: 'Page titles, descriptions, structured data and a sitemap from day one.',
    icon: 'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z',
  },
  {
    title: 'Hosting',
    desc: 'Fast, secure hosting on Cloudflare, included in the monthly price.',
    icon: 'M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z',
  },
  {
    title: `Yours after ${TERM_MONTHS} months`,
    desc: 'Then stay on month to month for hosting and changes, or take it wherever you like.',
    icon: 'M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z',
  },
];

function Check({ featured }: { featured?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'mt-0.5 flex items-center justify-center w-5 h-5 rounded-full border shrink-0',
        featured ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300' : 'border-emerald-500/20 text-emerald-400'
      )}
    >
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const { featured } = plan;
  return (
    <div
      className={cn(
        'plan-card relative rounded-3xl p-px',
        featured
          ? 'bg-gradient-to-b from-emerald-400/60 via-emerald-400/15 to-white/[0.06] shadow-[0_0_90px_-20px_rgba(52,211,153,0.35)]'
          : 'bg-white/[0.07] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)]'
      )}
    >
      {featured && (
        <span className="absolute -top-3 left-8 z-10 rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-950">
          Recommended
        </span>
      )}
      <div className="flex h-full flex-col rounded-[calc(1.5rem-1px)] bg-gradient-to-b from-zinc-900 to-zinc-950 p-7 lg:p-8">
        <h2 className="text-lg font-semibold text-white tracking-[-0.02em]">{plan.name}</h2>
        <p className="mt-2 min-h-[3rem] text-sm text-white/55 font-light leading-relaxed">{plan.blurb}</p>

        <div className="mt-8 flex h-[4.5rem] items-end gap-2 text-white" style={{ fontFamily: serif }}>
          {plan.price !== null ? (
            <>
              <span className="leading-none">
                <span className="relative -top-7 mr-0.5 text-3xl text-white/60">$</span>
                <span className="text-7xl tracking-[-0.02em]">{plan.price}</span>
              </span>
              <span className="pb-2 text-sm text-white/50 font-light" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
                / month
              </span>
            </>
          ) : (
            <span className="text-6xl leading-none tracking-[-0.02em]">Quoted</span>
          )}
        </div>
        <p className="mt-3 text-xs text-white/45 font-light">
          {plan.price !== null ? `$0 upfront · ${TERM_MONTHS}-month plan` : 'A written quote after a free call'}
        </p>

        <div className="my-7 h-px bg-white/[0.07]" />

        <ul className="space-y-3.5">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3">
              <Check featured={featured} />
              <span className="text-sm text-white/70 font-light leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          <a
            href="/contact"
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium',
              'transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] active:!scale-[0.97]',
              featured
                ? 'bg-emerald-400 text-zinc-950 hover:bg-emerald-300'
                : 'border border-white/15 text-white hover:border-white/30 hover:bg-white/[0.06]'
            )}
          >
            {plan.cta}
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Pricing() {
  const pageRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLElement>(null);
  const termPlans = plans.filter((plan): plan is Plan & { price: number } => plan.price !== null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useGSAP(() => {
    const page = pageRef.current;
    if (!page) return;

    gsap.from(page.querySelectorAll('.pr-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
    });
    gsap.from(page.querySelectorAll('.plan-card'), {
      y: 30,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      delay: 0.25,
      ease: 'power3.out',
    });
    gsap.from(page.querySelectorAll('.inc-tile'), {
      y: 20,
      opacity: 0,
      duration: 0.6,
      stagger: 0.06,
      ease: 'power2.out',
      scrollTrigger: { trigger: page.querySelector('.inc-grid'), start: 'top 85%' },
    });
    gsap.from(page.querySelectorAll('.cta-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: { trigger: ctaRef.current, start: 'top 85%' },
    });
  }, [], pageRef);

  return (
    <div ref={pageRef} className="min-h-screen flex flex-col bg-surface">
      <PageHead
        path={PATH}
        title="Website Pricing: $0 Upfront, From $79 a Month | Hargrave Labs"
        description={DESCRIPTION}
      />
      {/* Escape "<" so the JSON can never close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd).replace(/</g, '\\u003c') }}
      />
      <main className="flex-1">
        <section className="relative section-dark my-2">
          <GrainOverlay />
          <div className="absolute top-[18%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] lg:w-[760px] h-[320px] lg:h-[520px] bg-emerald-500/[0.05] rounded-full blur-[70px] lg:blur-[140px] pointer-events-none" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent pointer-events-none" />

          <Container className="relative z-10 pt-10 pb-16 lg:pb-24">
            <header>
              <a href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-white tracking-[-0.03em]">
                <HLMark className="h-[0.95em]" />
                {siteConfig.name}
              </a>
            </header>

            <div className="mt-16 lg:mt-24 text-center">
              <p className="pr-anim label-style mb-4">Pricing</p>
              <h1 className="pr-anim text-4xl sm:text-5xl xl:text-6xl font-semibold text-white tracking-[-0.04em] leading-[1.05] text-balance">
                A custom website for{' '}
                <span className="text-emerald-300 font-normal italic tracking-[-0.01em]" style={{ fontFamily: serif }}>
                  $0 upfront.
                </span>
              </h1>
              <p className="pr-anim mt-6 mx-auto max-w-2xl text-white/60 text-lg font-light leading-relaxed text-balance">
                Pay monthly instead of a big bill at the start. Both website plans run for {TERM_MONTHS} months, then
                the site is yours. For tradies and small businesses across Australia.
              </p>
              <p className="pr-anim mt-8 inline-flex items-center gap-2.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-2 text-left text-sm text-emerald-200/90 font-light">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                <span>
                  <strong className="font-semibold text-emerald-200">Launch offer.</strong> {LAUNCH_OFFER}
                </span>
              </p>
            </div>

            <div className="mt-16 lg:mt-20 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 items-stretch">
              {plans.map((plan) => (
                <PlanCard key={plan.name} plan={plan} />
              ))}
            </div>

            <p className="pr-anim mt-10 mx-auto max-w-2xl text-center text-xs text-white/40 font-light leading-relaxed text-balance">
              All prices in Australian dollars. Website plans run for {TERM_MONTHS} months:{' '}
              {termPlans.map((plan, i) => (
                <span key={plan.name}>
                  {i > 0 && ', or '}
                  {termTotal(plan.price)}
                  {i === 0 && ' in total'} on {plan.name}
                </span>
              ))}
              . After that the site is yours, and you can stay on month to month for hosting and changes.
            </p>
          </Container>
        </section>

        <section className="mx-4 py-20 lg:py-28">
          <Container>
            <p className="label-style mb-4 text-center">Every website plan</p>
            <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-semibold text-zinc-900 tracking-[-0.04em] leading-[1.05] text-balance">
              What&apos;s included
            </h2>
            <div className="inc-grid mt-12 lg:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {included.map((item) => (
                <div key={item.title} className="inc-tile hover-lift rounded-3xl border border-zinc-200/80 bg-white p-6">
                  <span className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-600" aria-hidden>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-zinc-900 tracking-[-0.02em]">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-zinc-500 font-light leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section className="mx-4 pb-20 lg:pb-28">
          <Container>
            <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-semibold text-zinc-900 tracking-[-0.04em] leading-[1.05] text-balance">
              Pricing questions
            </h2>
            <FaqList items={faqs.filter((faq) => faq.onPricingPage)} className="mt-12 lg:mt-16" />
          </Container>
        </section>

        <section
          ref={ctaRef}
          className="relative overflow-hidden rounded-[2.5rem] mx-4 my-2 py-24 lg:py-32 bg-[#050706]"
          style={{ colorScheme: 'dark' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-[#050706]">
            <GrainOverlay />
          </div>
          <div className="absolute inset-0 pointer-events-none" aria-hidden>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-emerald-500/[0.04] rounded-full blur-[150px]" />
          </div>

          <Container className="relative z-10 text-center">
            <h2 className="cta-anim text-3xl sm:text-4xl lg:text-5xl font-semibold text-white text-balance tracking-[-0.05em] leading-[1.05]">
              Not sure which plan suits you?
            </h2>
            <p className="cta-anim mt-5 text-white/55 text-lg font-light">
              Book a free 30-minute call and we&apos;ll tell you. There&apos;s no obligation to go ahead.
            </p>
            <div className="cta-anim mt-10 flex justify-center">
              <a
                href="/contact"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-black text-sm font-medium transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-zinc-100 active:!scale-[0.97]"
              >
                Book a free 30-minute call
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>
            </div>
          </Container>
        </section>
      </main>

      <footer className="mx-4">
        <Container className="py-10 text-xs text-zinc-500">
          &copy; <CurrentYear /> {siteConfig.name}.{' '}
          <a href="/" className="underline underline-offset-2 hover:text-zinc-900">
            Back to the home page
          </a>
        </Container>
      </footer>
    </div>
  );
}
