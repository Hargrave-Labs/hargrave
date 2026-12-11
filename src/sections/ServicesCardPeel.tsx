import { useRef, lazy, Suspense, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { cn } from '../lib/utils';
import { Container } from '../components/ui/Container';
import { NightBand } from '../components/ui/NightBand';
import { Panel } from '../components/ui/Panel';
import { Body, Eyebrow, SectionHeading, Subheading } from '../components/ui/Typography';
import { eyebrowClass, eyebrowTones, mockDotTones, mutedTones, ruleTones, textTones } from '../components/ui/system';

gsap.registerPlugin(ScrollTrigger);

/* ─── Data ─────────────────────────────────────────────────────────── */

interface Step {
  num: string;
  title: string;
  desc: string;
}

interface DisciplineContent {
  id: string;
  label: string;
  title: string;
  desc: string;
  steps: Step[];
  callout?: { label: string; text: string };
}

const webSteps: Step[] = [
  { num: '01', title: 'Discovery & Strategy', desc: 'We audit your digital presence, map user journeys, and define measurable KPIs before a single pixel is placed.' },
  { num: '02', title: 'Design & Prototype', desc: 'Pixel-perfect UI with interactive prototypes you can click through — so you feel the product before we build it.' },
  { num: '03', title: 'Develop & Ship', desc: 'Production-grade React, Next.js, and headless CMS builds optimised for Core Web Vitals and SEO from day one.' },
  { num: '04', title: 'Launch & Optimise', desc: 'Ship confidently with CI/CD pipelines, then iterate using real-time analytics and A/B testing.' },
];

const aiSteps: Step[] = [
  { num: '01', title: 'Workflow Audit', desc: "We identify the manual, repetitive tasks draining your team's time and map them to automation opportunities." },
  { num: '02', title: 'Solution Architecture', desc: 'Custom AI pipelines designed around your data — from document processing to intelligent customer routing.' },
  { num: '03', title: 'Build & Integrate', desc: 'Production-ready automation deployed into your existing stack — Slack, CRM, ERP, or bespoke internal tools.' },
  { num: '04', title: 'Monitor & Scale', desc: 'Continuous performance tracking with human-in-the-loop oversight, scaling workflows as your business grows.' },
];

const webContent: DisciplineContent = {
  id: 'services-web',
  label: 'Web Development',
  title: 'Bespoke websites that convert and scale.',
  desc: 'From high-converting landing pages to complex web applications, we build digital experiences that rank, engage, and drive revenue — engineered for performance from the ground up.',
  steps: webSteps,
  callout: {
    label: 'Performance First',
    text: 'Every site ships with responsive design across all breakpoints, and SEO-ready architecture — no shortcuts.',
  },
};

const aiContent: DisciplineContent = {
  id: 'services-ai',
  label: 'AI Automation',
  title: 'Intelligent automation that works while you sleep.',
  desc: 'We design and deploy AI-powered workflows that eliminate busywork, reduce errors, and free your team to focus on high-value decisions — not data entry.',
  steps: aiSteps,
};

/* ─── Lazy-loaded wireframes (mobile perf) ─────────────────────────── */

const WebWireframeLazy = lazy(() =>
  Promise.resolve({ default: WebWireframe })
);
const AiWireframeLazy = lazy(() =>
  Promise.resolve({ default: AiWireframe })
);

/* ─── Sub-components ───────────────────────────────────────────────── */

/** A mockup's inner surface: the night card's hairline and fill, one radius down. */
const mockSurface = cn('rounded-xl border bg-white/[0.03]', ruleTones.night);

/** A mockup's skeleton line or block. */
const mockLine = 'rounded bg-white/10';
const mockLineQuiet = 'rounded bg-white/[0.06]';

/** One numbered step: the number in tabular figures, then the title and line. */
function StepItem({ step }: { step: Step }) {
  return (
    <li className="group grid grid-cols-[2.25rem_1fr] items-baseline gap-x-3 py-4 first:pt-0 last:pb-0">
      <span
        aria-hidden="true"
        className="text-xs font-medium tabular-nums text-white opacity-40 transition-opacity duration-200 ease-[var(--ease-out)] group-hover:opacity-100"
      >
        {step.num}
      </span>
      <div>
        <Subheading as="h4" size="sm" tone="night">
          {step.title}
        </Subheading>
        <Body size="sm" tone="night" className="mt-1">
          {step.desc}
        </Body>
      </div>
    </li>
  );
}

/** The mockup frame: a night card, one step inside the discipline card. Decorative. */
function MockFrame({ children }: { children: ReactNode }) {
  return (
    <Panel tone="night" padded={false} className="overflow-hidden rounded-2xl bg-night/60 p-6">
      {children}
    </Panel>
  );
}

function WebWireframe() {
  return (
    <MockFrame>
      <div className="mb-5 flex items-center gap-2">
        <div className={cn('size-2.5 rounded-full', mockDotTones.night)} />
        <div className={cn('size-2.5 rounded-full', mockDotTones.night)} />
        <div className={cn('size-2.5 rounded-full', mockDotTones.night)} />
        <div className="ml-3 h-5 max-w-[200px] flex-1 rounded-md bg-white/[0.06]" />
      </div>
      <div className="mb-5 flex items-center gap-3">
        <div className="size-8 rounded-lg bg-white/10" />
        <div className="flex flex-1 items-center gap-2">
          <div className={cn('h-2 w-16', mockLine)} />
          <div className={cn('h-2 w-12', mockLineQuiet)} />
          <div className={cn('h-2 w-14', mockLineQuiet)} />
        </div>
        <div className="h-6 w-16 rounded-full bg-emerald-400/20" />
      </div>
      <div className={cn('mb-4 flex h-28 flex-col justify-end p-4', mockSurface)}>
        <div className={cn('mb-2 h-3 w-3/4', mockLine)} />
        <div className={cn('h-2 w-1/2', mockLineQuiet)} />
      </div>
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className={cn('flex h-16 flex-col justify-between p-3', mockSurface)}>
            <div className={cn('h-2 w-8', mockLine)} />
            <div className={cn('h-1.5 w-full', mockLineQuiet)} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className={cn('h-24', mockSurface)} />
        <div className={cn('h-24', mockSurface)} />
      </div>
    </MockFrame>
  );
}

const pipeline = [
  { label: 'Data Ingestion', status: 'complete' as const, width: '100%' },
  { label: 'AI Processing', status: 'active' as const, width: '72%' },
  { label: 'Quality Check', status: 'pending' as const, width: '0%' },
];

function AiWireframe() {
  return (
    <MockFrame>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-2 animate-pulse rounded-full bg-emerald-400" />
          <span className={cn('text-[11px] uppercase tracking-[0.2em]', mutedTones.night)}>Pipeline Active</span>
        </div>
        <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300">
          Live
        </span>
      </div>
      <div className="space-y-3">
        {pipeline.map((node) => (
          <div key={node.label} className={cn('p-4', mockSurface)}>
            <div className="mb-2.5 flex items-center justify-between">
              <span className={cn('text-xs font-medium', textTones.night)}>{node.label}</span>
              <span
                className={cn(
                  'text-[10px] font-medium',
                  node.status === 'complete' && 'text-emerald-300',
                  node.status === 'active' && 'text-white/70',
                  node.status === 'pending' && 'text-white/40'
                )}
              >
                {node.status === 'complete' ? 'Complete' : node.status === 'active' ? 'Running...' : 'Queued'}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={cn(
                  'h-full rounded-full',
                  node.status === 'complete' && 'bg-emerald-400',
                  node.status === 'active' && 'bg-emerald-300/50',
                  node.status === 'pending' && 'bg-white/5'
                )}
                style={{ width: node.width }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-400/[0.07] p-4">
        <div className="mb-3 flex items-center gap-2">
          <svg className="size-3.5 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
          <span className={cn(eyebrowClass, eyebrowTones.night)}>Output Ready</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded bg-emerald-300/10" />
          <div className="h-2 w-4/5 rounded bg-emerald-300/10" />
          <div className="h-2 w-3/5 rounded bg-emerald-300/10" />
        </div>
      </div>
    </MockFrame>
  );
}

/* ─── Card content layout ──────────────────────────────────────────── */

function CardContent({ content, wireframe }: { content: DisciplineContent; wireframe: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-16">
      <div>
        <Eyebrow tone="night" className="mb-3">
          {content.label}
        </Eyebrow>
        <Subheading id={content.id} tone="night">
          {content.title}
        </Subheading>
        <Body tone="night" className="mt-4 max-w-lg">
          {content.desc}
        </Body>

        <ol role="list" className="mt-8 max-w-lg divide-y divide-white/10">
          {content.steps.map((step) => (
            <StepItem key={step.num} step={step} />
          ))}
        </ol>

        {content.callout && (
          <div className={cn('mt-8 max-w-sm rounded-2xl border bg-white/[0.03] p-5', ruleTones.night)}>
            <div className="mb-2 flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
              <Eyebrow tone="night" as="span">
                {content.callout.label}
              </Eyebrow>
            </div>
            <Body size="sm" tone="night">
              {content.callout.text}
            </Body>
          </div>
        )}
      </div>

      <div className="hidden lg:block">
        <Suspense fallback={null}>{wireframe}</Suspense>
      </div>
    </div>
  );
}

/* ─── Main Component ───────────────────────────────────────────────── */

export default function ServicesCardPeel() {
  const sectionRef = useRef<HTMLElement>(null);
  const webCardRef = useRef<HTMLDivElement>(null);
  const aiCardRef = useRef<HTMLDivElement>(null);

  // Simple fade-in on scroll for all screen sizes
  useGSAP(() => {
    if (!webCardRef.current || !aiCardRef.current) return;

    gsap.from(webCardRef.current, {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: webCardRef.current,
        start: 'top 80%',
        fastScrollEnd: true,
      },
    });
    gsap.from(aiCardRef.current, {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: aiCardRef.current,
        start: 'top 80%',
        fastScrollEnd: true,
      },
    });
  }, [], sectionRef);

  return (
    <NightBand
      as="section"
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="my-2 py-20 lg:py-28"
    >
      <Container>
        {/* Section header */}
        <div className="mb-12 lg:mb-16">
          <Eyebrow tone="night" className="mb-4">
            Our Services
          </Eyebrow>
          <SectionHeading id="services-heading" tone="night">
            Two disciplines.<br />One seamless partner.
          </SectionHeading>
        </div>

        {/* Stacked cards */}
        <div className="space-y-6">
          <Panel ref={webCardRef} tone="night" as="article" aria-labelledby={webContent.id} className="lg:p-10">
            <CardContent content={webContent} wireframe={<WebWireframeLazy />} />
          </Panel>

          <Panel ref={aiCardRef} tone="night" as="article" aria-labelledby={aiContent.id} className="lg:p-10">
            <CardContent content={aiContent} wireframe={<AiWireframeLazy />} />
          </Panel>
        </div>
      </Container>
    </NightBand>
  );
}
