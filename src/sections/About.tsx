import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useGSAP } from '../hooks/useGSAP';
import { cn } from '../lib/utils';
import { Container } from '../components/ui/Container';
import { IconTile } from '../components/ui/IconTile';
import { Panel } from '../components/ui/Panel';
import { Body, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { eyebrowClass, eyebrowTones, mockDotTones, mutedTones, ruleTones, textTones } from '../components/ui/system';

gsap.registerPlugin(ScrollTrigger);

const capabilities = [
  { icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z', label: 'AI Workflow Design' },
  { icon: 'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z', label: 'Rapid Prototyping' },
  { icon: 'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5', label: 'React & Next.js Export' },
  { icon: 'M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z', label: 'Cloud-Native Delivery' },
  { icon: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z', label: 'Enterprise Security' },
  { icon: 'M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z', label: 'Performance Analytics' },
];

const values = [
  { label: 'Efficiency', desc: 'Streamlined processes that save time and resources' },
  { label: 'Innovation', desc: 'Cutting-edge AI solutions tailored to your needs' },
  { label: 'Partnership', desc: 'A single trusted partner for your digital growth' },
];

/** The mockup's bars fill left to right through clip-path, so nothing animates width. */
const barHidden = { clipPath: 'inset(0% 100% 0% 0% round 9999px)' };
const barShown = { clipPath: 'inset(0% 0% 0% 0% round 9999px)' };

/** A mockup "window" dot: zinc, where the mock once had red, yellow and green traffic lights. */
function MockDot({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('block rounded-full', mockDotTones.night, className)} />;
}

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const cardY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  useGSAP(() => {
    if (!sectionRef.current) return;
    gsap.from(sectionRef.current.querySelectorAll('.about-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', once: true },
    });
  }, [], sectionRef);

  useGSAP(() => {
    if (!sectionRef.current) return;
    gsap.from(sectionRef.current.querySelectorAll('.cap-item'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: sectionRef.current.querySelector('.cap-grid'), start: 'top 85%', once: true },
    });
  }, [], sectionRef);

  return (
    <section id="about" ref={sectionRef} className="relative mx-4 py-24 lg:py-36">
      <Container>
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2 lg:gap-20">
          {/* Left — text */}
          <div>
            <SectionHeading className="about-anim">
              Where AI Expertise
              <br />
              Meets Development
              <br />
              Excellence
            </SectionHeading>
            <Lead className="about-anim mt-6">
              Hargrave Labs brings the best of both worlds: innovative AI automation to optimise processes and expert web development to establish your online presence. With our specialised dual-focus approach, we provide your business with a single, trusted partner to elevate efficiency, engagement, and growth.
            </Lead>

            {/* Values / mission */}
            <ul role="list" className="about-anim mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {values.map((value) => (
                <Panel key={value.label} as="li" padded={false} className="p-5">
                  <Subheading size="sm">{value.label}</Subheading>
                  <Body size="sm" className="mt-1.5">
                    {value.desc}
                  </Body>
                </Panel>
              ))}
            </ul>
          </div>

          {/* Right — the analysis mockup: a night card on paper, decorative */}
          <motion.div ref={cardRef} style={{ y: reduceMotion ? 0 : cardY }} className="relative">
            {/* The night Panel, on its own night ground so it reads on paper. */}
            <Panel tone="night" className="overflow-hidden bg-night text-white" style={{ colorScheme: 'dark' }}>
              {/* Window chrome */}
              <div className="mb-6 flex items-center gap-2">
                <MockDot className="size-3" />
                <MockDot className="size-3" />
                <MockDot className="size-3" />
              </div>
              <div className="space-y-4">
                {/* Hero visual: a flat emerald tint */}
                <div className="flex h-32 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-400/[0.07]">
                  <span className={cn(eyebrowClass, eyebrowTones.night)}>Brand Analysis</span>
                </div>
                {/* Progress bars */}
                <Panel tone="night" padded={false} className="rounded-2xl p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className={cn('text-[11px] uppercase tracking-[0.2em]', mutedTones.night)}>
                      System Analysis
                    </span>
                    <div className="flex gap-1">
                      <MockDot className="size-2.5" />
                      <MockDot className="size-2.5" />
                      <MockDot className="size-2.5" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full w-[78%] rounded-full bg-emerald-400"
                        initial={reduceMotion ? false : barHidden}
                        whileInView={barShown}
                        transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
                        viewport={{ once: true }}
                      />
                    </div>
                    <div className="h-2 w-3/4 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full w-[62%] rounded-full bg-zinc-400"
                        initial={reduceMotion ? false : barHidden}
                        whileInView={barShown}
                        transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
                        viewport={{ once: true }}
                      />
                    </div>
                  </div>
                </Panel>
                {/* Status bar */}
                <motion.div
                  className="flex items-center gap-3 rounded-2xl border border-emerald-300/15 bg-emerald-400/[0.07] px-4 py-3"
                  initial={reduceMotion ? false : { opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  viewport={{ once: true }}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="rounded bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">AI</span>
                    <span className={cn('rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold', mutedTones.night)}>UX</span>
                  </span>
                  <span className={cn('text-sm font-light', textTones.night)}>Generating 12 variants...</span>
                </motion.div>
              </div>
            </Panel>
          </motion.div>
        </div>

        {/* Capability grid */}
        <ul
          role="list"
          className={cn(
            'cap-grid mt-20 grid grid-cols-1 gap-x-12 gap-y-2 border-t pt-10 sm:grid-cols-2 lg:mt-28 lg:grid-cols-3 lg:pt-12',
            ruleTones.paper
          )}
        >
          {capabilities.map((cap) => (
            <li
              key={cap.label}
              className="cap-item flex items-center gap-4 py-3 transition-[translate] duration-200 ease-[var(--ease-out)] hover:translate-x-1"
            >
              <IconTile path={cap.icon} />
              <span className="text-sm font-medium text-zinc-700">{cap.label}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
