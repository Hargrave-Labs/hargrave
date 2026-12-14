import { useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useGSAP } from '../hooks/useGSAP';
import { cn } from '../lib/utils';
import { Container } from '../components/ui/Container';
import { Lead, SectionHeading } from '../components/ui/Typography';
import { mockDotTones, ruleTones } from '../components/ui/system';

gsap.registerPlugin(ScrollTrigger);

const values = [
  { label: 'Efficiency', desc: 'Streamlined processes that save time and resources' },
  { label: 'Innovation', desc: 'Cutting-edge AI solutions tailored to your needs' },
  { label: 'Partnership', desc: 'A single trusted partner for your digital growth' },
];

/** Outline icons on a 24-unit grid, drawn inside the diagram's SVG. */
const ICON = {
  mail: 'M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75',
  chat: 'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
  doc: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  spark: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z',
  records: 'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125',
  calendar: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
  chart: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
  send: 'M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5',
};

// The canvas is 520 by 400. Work comes in on the left, passes through the AI step in the middle and
// goes out to the tools on the right. Each curve meets the core a little above or below its centre,
// in proportion to where its tile sits, so the lines fan rather than converge on one point.
const CORE = { x: 260, y: 200, size: 104 };
const TILE = 56;
const INPUTS = [
  { y: 88, icon: ICON.mail },
  { y: 200, icon: ICON.chat },
  { y: 312, icon: ICON.doc },
];
const OUTPUTS = [
  { y: 56, icon: ICON.records },
  { y: 152, icon: ICON.calendar },
  { y: 248, icon: ICON.chart },
  { y: 344, icon: ICON.send },
];
const IN_X = 56;
const OUT_X = 464;
const inPath = (y: number) => {
  const end = CORE.y + (y - CORE.y) * 0.3;
  return `M${IN_X + TILE / 2} ${y}C146 ${y} 146 ${end} ${CORE.x - CORE.size / 2} ${end}`;
};
const outPath = (y: number) => {
  const start = CORE.y + (y - CORE.y) * 0.25;
  return `M${CORE.x + CORE.size / 2} ${start}C374 ${start} 374 ${y} ${OUT_X - TILE / 2} ${y}`;
};

const EMERALD = '#6ee7b7';
const LIT_EDGE = 'rgba(110,231,183,0.3)';
// One pass of work along a line takes half of a 1.4s cycle; the outgoing pulses start as the incoming
// ones arrive. Three cycles, then everything rests: under five seconds of movement in all.
const PULSE = 'motion-safe:[.is-running_&]:animate-[flow-pulse_1.4s_linear_3_both]';

function Glyph({ d, x, y, size = 24 }: { d: string; x: number; y: number; size?: number }) {
  const s = size / 24;
  return (
    <path
      d={d}
      transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5 / s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** An icon tile, lit in the markup; the timeline dims it first when there is motion. */
function Tile({ x, y, icon, side }: { x: number; y: number; icon: string; side: 'in' | 'out' }) {
  return (
    <g data-node={side} style={{ color: EMERALD }}>
      <rect
        x={x - TILE / 2}
        y={y - TILE / 2}
        width={TILE}
        height={TILE}
        rx={16}
        fill="rgba(255,255,255,0.035)"
        stroke={LIT_EDGE}
        strokeWidth={1}
      />
      <Glyph d={icon} x={x} y={y} />
    </g>
  );
}

/**
 * Automation, drawn without words: three kinds of incoming work flow into one AI step, which hands
 * the results on to four tools, each ticked as it completes. Once lit, pulses of work run along the
 * lines a few times and stop. Everything is lit in the markup, so without motion it simply shows.
 */
function FlowDiagram() {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 520 400" className="block h-auto w-full" fill="none" aria-hidden="true">
      <defs>
        <pattern id={`${id}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="0.9" fill="rgba(255,255,255,0.08)" />
        </pattern>
        <radialGradient id={`${id}-fade`} cx="50%" cy="50%" r="60%">
          <stop offset="0.55" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="520" height="400" fill={`url(#${id}-fade)`} />
        </mask>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#34d399" stopOpacity="0.22" />
          <stop offset="1" stopColor="#34d399" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The canvas a workflow is built on, fading out towards the edges. */}
      <rect width="520" height="400" fill={`url(#${id}-grid)`} mask={`url(#${id}-mask)`} />

      {/* The lines: a faint track, the emerald line drawn over it as the flow lights, and the pulse. */}
      {[...INPUTS.map((n) => ({ d: inPath(n.y), side: 'in' })), ...OUTPUTS.map((n) => ({ d: outPath(n.y), side: 'out' }))].map(
        ({ d, side }, i) => (
          <g key={d}>
            <path d={d} stroke="rgba(255,255,255,0.1)" strokeWidth={1.5} />
            <path data-draw={side} d={d} pathLength={100} stroke="rgba(110,231,183,0.45)" strokeWidth={1.5} style={{ strokeDasharray: 100, strokeDashoffset: 0 }} />
            <path
              d={d}
              pathLength={100}
              stroke="#f4f5f2"
              strokeWidth={2}
              strokeLinecap="round"
              className={PULSE}
              style={{
                strokeDasharray: '5 200',
                strokeDashoffset: 7,
                opacity: 0,
                animationDelay: `${side === 'in' ? i * 90 : 700 + (i - INPUTS.length) * 90}ms`,
              }}
            />
          </g>
        )
      )}

      {INPUTS.map((n) => (
        <Tile key={n.y} x={IN_X} y={n.y} icon={n.icon} side="in" />
      ))}

      {/* The AI step: a larger tile with a soft glow, ringed by a dashed orbit that turns once while
          the work flows. */}
      <circle data-glow cx={CORE.x} cy={CORE.y} r={104} fill={`url(#${id}-glow)`} />
      <circle
        cx={CORE.x}
        cy={CORE.y}
        r={70}
        stroke="rgba(110,231,183,0.28)"
        strokeWidth={1}
        strokeLinecap="round"
        strokeDasharray="1.5 7"
        className="origin-center [transform-box:fill-box] motion-safe:[.is-running_&]:animate-[spin_4.9s_linear_1]"
      />
      <g data-node="core" style={{ color: EMERALD }}>
        <rect
          x={CORE.x - CORE.size / 2}
          y={CORE.y - CORE.size / 2}
          width={CORE.size}
          height={CORE.size}
          rx={30}
          fill="rgba(52,211,153,0.1)"
          stroke="rgba(110,231,183,0.5)"
          strokeWidth={1}
        />
        <Glyph d={ICON.spark} x={CORE.x} y={CORE.y} size={42} />
      </g>

      {OUTPUTS.map((n) => (
        <g key={n.y}>
          <Tile x={OUT_X} y={n.y} icon={n.icon} side="out" />
          {/* Done: a tick on the tile's corner. */}
          <g transform={`translate(${OUT_X + TILE / 2 - 4} ${n.y - TILE / 2 + 4})`}>
            <g data-tick>
              <circle r={9} fill="#34d399" />
              <path d="M-4 0.5l2.6 2.6L4-3" stroke="#0a0b0a" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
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

  // The diagram lights once, in the order work travels: the inputs, their lines, the AI step, the
  // lines out, the tools, then the ticks; about two seconds. Then the pulses run (see FlowDiagram).
  useGSAP(() => {
    const diagram = diagramRef.current;
    if (!diagram) return;
    const q = (sel: string) => diagram.querySelectorAll(sel);
    const draw = { strokeDashoffset: 100, duration: 0.4, stagger: 0.06, ease: 'power1.out' };
    gsap
      .timeline({
        scrollTrigger: { trigger: diagram, start: 'top 70%', once: true },
        onComplete: () => diagram.classList.add('is-running'),
      })
      .from(q('[data-node="in"]'), { opacity: 0.3, duration: 0.3, stagger: 0.08, ease: 'power2.out' })
      .from(q('[data-draw="in"]'), draw, '-=0.15')
      .from(q('[data-node="core"]'), { opacity: 0.3, scale: 0.92, transformOrigin: '50% 50%', duration: 0.4, ease: 'power2.out' }, '-=0.12')
      .from(q('[data-glow]'), { opacity: 0, duration: 0.6, ease: 'power1.out' }, '<')
      .from(q('[data-draw="out"]'), draw, '-=0.2')
      .from(q('[data-node="out"]'), { opacity: 0.3, duration: 0.3, stagger: 0.07, ease: 'power2.out' }, '-=0.3')
      .from(q('[data-tick]'), { scale: 0, transformOrigin: '50% 50%', duration: 0.3, stagger: 0.07, ease: 'back.out(2.2)' }, '-=0.2');
  }, [], diagramRef);

  return (
    <section id="about" ref={sectionRef} className="relative mx-4 py-24 lg:py-36">
      <Container>
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading className="about-anim max-w-[14em]">Where AI expertise meets development excellence</SectionHeading>
            <Lead className="about-anim mt-6">
              Hargrave Labs brings the best of both worlds: innovative AI automation to optimise processes and expert web development to establish your online presence. With our specialised dual-focus approach, we provide your business with a single, trusted partner to elevate efficiency, engagement, and growth.
            </Lead>

            {/* The values, as a hairline list: what each word means to us, beside it. */}
            <dl className={cn('about-anim mt-10 max-w-[56ch] border-t', ruleTones.paper)}>
              {values.map((value) => (
                <div
                  key={value.label}
                  className={cn('grid grid-cols-1 gap-1 border-b py-4 sm:grid-cols-[9rem_1fr] sm:gap-6', ruleTones.paper)}
                >
                  <dt className="text-base font-semibold text-ink">{value.label}</dt>
                  <dd className="text-base leading-relaxed text-zinc-600">{value.desc}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Automation at work, drawn without words. */}
          <motion.div style={{ y: reduceMotion ? 0 : cardY }} className="relative">
            <div
              ref={diagramRef}
              role="img"
              aria-label="An automation at work: emails, messages and documents flow into one AI step, which passes the results on to records, a calendar, reports and replies, each marked done."
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-night p-5 text-white sm:p-8"
              style={{ colorScheme: 'dark' }}
            >
              <div aria-hidden="true" className="mb-4 flex items-center gap-2 sm:mb-6">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={cn('block size-2.5 rounded-full', mockDotTones.night)} />
                ))}
              </div>
              <FlowDiagram />
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
