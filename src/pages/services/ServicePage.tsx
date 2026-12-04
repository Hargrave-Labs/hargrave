import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { useGSAP } from '../../hooks/useGSAP';
import { Container } from '../../components/ui/Container';
import { GrainOverlay } from '../../components/ui/GrainOverlay';
import { HLMark } from '../../components/ui/HLMark';
import { PageHead } from '../../components/PageHead';
import { CurrentYear } from '../../components/CurrentYear';
import { SITE_URL, siteConfig } from '../../config/site';
import { cn } from '../../lib/utils';
import { getPortfolioProjects, urlFor, type PortfolioProject } from '../../lib/sanity';

gsap.registerPlugin(ScrollTrigger);

// Same area as the ProfessionalService JSON-LD in index.html.
const areaServed = { '@type': 'Country', name: 'Australia' };

export interface ServicePageProps {
  /** The page's route, document title and meta description. */
  path: string;
  title: string;
  description: string;
  /** Name and serviceType for the page's Service JSON-LD. */
  service: { name: string; serviceType: string };
  /** Eyebrow above the H1: the service's label in the home page Services section. */
  label: string;
  heading: string;
  intro: string;
  /** The service's wireframe from the home page Services section (desktop only). */
  wireframe: ReactNode;
  list: { heading: string; items: string[] };
  steps: { heading: string; items: { title: string; desc: string }[] };
  /** Shows the portfolio projects from Sanity under this heading. */
  recentWork?: { heading: string };
  /** The closing call to action: a button to /contact, and optionally a text link beside it. */
  cta: { heading: string; button: string; secondary?: { label: string; href: string } };
  isAI?: boolean;
}

function RecentWork({ heading }: { heading: string }) {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    getPortfolioProjects()
      .then(setProjects)
      .catch(() => {});
  }, []);

  // The section mounts only once projects arrive, which pushes the CTA down;
  // re-measure so its scroll trigger fires in the right place.
  useEffect(() => {
    if (projects.length) ScrollTrigger.refresh();
  }, [projects.length]);

  if (!projects.length) return null;

  return (
    <section className="mx-4 py-20 lg:py-28">
      <Container>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-zinc-900 tracking-[-0.04em] leading-[1.05]">
          {heading}
        </h2>
        <div className="mt-10 lg:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, i) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              viewport={{ once: true, margin: '-50px' }}
            >
              <a
                href={project.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-lift group block overflow-hidden rounded-3xl border border-zinc-200/80 bg-white"
              >
                <div className="aspect-[16/10] overflow-hidden bg-zinc-100">
                  <img
                    src={urlFor(project.landscapeImage).width(1200).auto('format').url()}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 p-6">
                  <h3 className="text-xl font-semibold text-zinc-900 tracking-[-0.03em] leading-snug">{project.title}</h3>
                  <svg className="w-4 h-4 shrink-0 text-zinc-400 transition-colors duration-200 group-hover:text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                  </svg>
                </div>
              </a>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function ServicePage({
  path,
  title,
  description,
  service,
  label,
  heading,
  intro,
  wireframe,
  list,
  steps,
  recentWork,
  cta,
  isAI = false,
}: ServicePageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description,
    serviceType: service.serviceType,
    areaServed,
    provider: { '@id': `${SITE_URL}/#organization` },
  };

  useGSAP(() => {
    const page = pageRef.current;
    if (!page) return;

    gsap.from(page.querySelectorAll('.svc-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
    });
    page.querySelectorAll('.svc-card').forEach((card) => {
      gsap.from(card, {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 80%', fastScrollEnd: true },
      });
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

  const cardClass = cn(
    'svc-card rounded-3xl bg-gradient-to-b from-zinc-900 to-zinc-950 border border-white/[0.06] p-6 lg:p-8',
    isAI ? 'shadow-[0_0_80px_-20px_rgba(52,211,153,0.06)]' : 'shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)]'
  );
  const badgeClass = isAI
    ? 'border-emerald-500/20 text-emerald-400/70 group-hover:border-emerald-400/50 group-hover:text-emerald-400 group-hover:shadow-[0_0_12px_rgba(52,211,153,0.15)]'
    : 'border-white/10 text-white/60 group-hover:border-emerald-400/40 group-hover:text-emerald-400';

  return (
    <div ref={pageRef} className="min-h-screen flex flex-col bg-surface">
      <PageHead path={path} title={title} description={description} />
      {/* Escape "<" so the JSON can never close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, '\\u003c') }}
      />
      <main className="flex-1">
        <section className="relative section-dark my-2">
          <div className="relative">
            <GrainOverlay />

            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] lg:w-[600px] h-[300px] lg:h-[600px] bg-emerald-500/[0.03] rounded-full blur-[60px] lg:blur-[120px] pointer-events-none" />

            <Container className="relative z-10 pt-10 pb-16 lg:pb-20">
              <header>
                <a href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-white tracking-[-0.03em]">
                  <HLMark className="h-[0.95em]" />
                  {siteConfig.name}
                </a>
              </header>

              <div className="mt-16 lg:mt-24 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div>
                  <p className="svc-anim label-style mb-4">{label}</p>
                  <h1 className="svc-anim text-4xl sm:text-5xl xl:text-6xl font-semibold text-white tracking-[-0.04em] leading-[1.05] text-balance">
                    {heading}
                  </h1>
                  <p className="svc-anim mt-6 text-white/60 text-lg font-light leading-relaxed max-w-xl">
                    {intro}
                  </p>
                </div>
                <div className="svc-anim hidden lg:block">{wireframe}</div>
              </div>

              <div className="mt-16 lg:mt-24 space-y-6">
                <div className={cardClass}>
                  <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-semibold text-white tracking-[-0.04em] leading-[1.15]">
                    {list.heading}
                  </h2>
                  <ul className="mt-6 lg:mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                    {list.items.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="mt-0.5 flex items-center justify-center w-6 h-6 rounded-full border border-emerald-500/20 text-emerald-400 shrink-0" aria-hidden>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </span>
                        <span className="text-white/60 text-sm sm:text-base font-light leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={cardClass}>
                  <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-semibold text-white tracking-[-0.04em] leading-[1.15]">
                    {steps.heading}
                  </h2>
                  <ol
                    className={cn(
                      'mt-6 lg:mt-8 grid grid-cols-1 gap-8',
                      steps.items.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'
                    )}
                  >
                    {steps.items.map((step, i) => (
                      <li key={step.title} className="group">
                        <span
                          aria-hidden
                          className={cn(
                            'flex items-center justify-center w-11 h-11 rounded-full border text-xs font-semibold transition-[border-color,color,box-shadow] duration-200 ease-[var(--ease-out)]',
                            badgeClass
                          )}
                        >
                          {i + 1}
                        </span>
                        <h3 className="mt-4 text-white font-semibold text-sm sm:text-base tracking-[-0.02em] leading-snug">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-white/55 text-sm font-light leading-relaxed">{step.desc}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </Container>
          </div>
        </section>

        {recentWork && <RecentWork heading={recentWork.heading} />}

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
              {cta.heading}
            </h2>
            <div className="cta-anim mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <a
                href="/contact"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-black text-sm font-medium transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-zinc-100 active:!scale-[0.97]"
              >
                {cta.button}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>
              {cta.secondary && (
                <a
                  href={cta.secondary.href}
                  className="text-sm text-white/70 underline underline-offset-4 decoration-white/30 transition-colors duration-200 hover:text-white hover:decoration-white"
                >
                  {cta.secondary.label}
                </a>
              )}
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
