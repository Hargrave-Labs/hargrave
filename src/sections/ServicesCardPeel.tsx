import { useRef, type ComponentType } from 'react';
import { cn } from '../lib/utils';
import { Container } from '../components/ui/Container';
import { NightBand } from '../components/ui/NightBand';
import { Body, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { ruleTones } from '../components/ui/system';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useFitScale, useScrollStage } from '../hooks/useScrollStage';

/* ─── Data ─────────────────────────────────────────────────────────── */

interface Step {
  title: string;
  text: string;
}

interface Discipline {
  id: string;
  name: string;
  title: string;
  desc: string;
  /** Four steps, one for each state of the picture. */
  steps: Step[];
  note?: string;
  /** The capabilities this discipline draws on, as one sentence. */
  capabilities: string;
  /** The picture: drawn at CANVAS_WIDTH by CANVAS_HEIGHT, it shows the state for the step in focus. */
  Visual: ComponentType<{ stage: number }>;
}

/* ─── The pictures ─────────────────────────────────────────────────── */

const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 384;
const DESKTOP = '(min-width: 1024px)';

// Tailwind 4 writes translate-* and scale-* to the `translate` and `scale` properties, not `transform`,
// so those are what the transitions name.
const motion = 'transition-[translate,scale,opacity,clip-path]';
const recolour = 'transition-[background-color,border-color,color,opacity] duration-500 ease-[var(--ease-smooth)]';
const card = 'rounded-2xl border border-white/10 bg-white/[0.03]';
const inkCard = 'rounded-xl border border-white/10 bg-ink';
const bar = 'block rounded-full';
// How long a leaving layer has to clear before the next one starts to arrive.
const ENTER_AFTER = 80;

/**
 * A layer that belongs to some states and not others. It leaves quickly (200ms, ease-out, no delay)
 * and arrives 80ms later on the smooth easing, so the old picture and the new one are never both
 * legible. `delay` staggers a group as it arrives, never as it leaves.
 */
function swap(shown: boolean, delay = 0) {
  return {
    className: cn(motion, shown ? 'duration-[800ms] ease-[var(--ease-smooth)]' : 'duration-200 ease-[var(--ease-out)]'),
    style: { transitionDelay: shown ? `${ENTER_AFTER + delay}ms` : '0ms' },
  };
}

/** A part moving or filling inside a layer that is already on screen: 700ms, delayed only on the way in. */
function part(on: boolean, delay = 0) {
  return {
    className: cn(motion, 'duration-700 ease-[var(--ease-smooth)]'),
    style: { transitionDelay: on ? `${delay}ms` : '0ms' },
  };
}

const ICONS = {
  lock: 'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z',
  spark:
    'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z',
  mail: 'M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75',
  read: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  route: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
  reply: 'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.969 5.969 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
  tick: 'M4.5 12.75l6 6 9-13.5',
  person: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
} as const;

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={cn('shrink-0', className)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

/* Web: the plan as a sitemap, then the wireframe a cursor clicks through, then the styled build
   with its code, then the live site with its padlock and an A/B test. */

const SITEMAP = [
  { label: 'Home', x: 190, y: 32, w: 100 },
  { label: 'Services', x: 26, y: 128, w: 92 },
  { label: 'About', x: 138, y: 128, w: 92 },
  { label: 'Work', x: 250, y: 128, w: 92 },
  { label: 'Contact', x: 362, y: 128, w: 92 },
];
const LEAVES = [
  { x: 18, y: 228 },
  { x: 76, y: 228 },
  { x: 382, y: 228 },
];
// The tree's branches in the window's body (480 by 340): Home to the four pages, then the leaves.
const BRANCHES = 'M240 68V98M72 98H408M72 98V128M184 98V128M296 98V128M408 98V128M72 164V196M44 196H102M44 196V228M102 196V228M408 164V228';

const CODE = [
  [0, ['w-10 bg-emerald-300/70', 'w-16 bg-white/30']],
  [1, ['w-14 bg-white/20', 'w-20 bg-emerald-300/50']],
  [2, ['w-24 bg-white/30', 'w-8 bg-white/15']],
  [2, ['w-12 bg-emerald-300/50', 'w-16 bg-white/20']],
  [1, ['w-20 bg-white/20']],
  [1, ['w-10 bg-white/25', 'w-12 bg-emerald-300/60']],
  [0, ['w-12 bg-emerald-300/70']],
] as const;

function WebBuild({ stage }: { stage: number }) {
  const page = stage >= 1;
  const styled = stage >= 2;
  const plan = swap(!page);
  const wire = swap(page);
  const address = swap(stage >= 3, 100);
  const code = swap(stage === 2);
  const test = swap(stage >= 3);
  return (
    <div className="relative size-full">
      <div className={cn(card, 'absolute inset-0 overflow-hidden bg-night')}>
        {/* The window bar. Once live, the address shows with its padlock. */}
        <div className="flex h-11 items-center gap-3 border-b border-white/10 px-4">
          <span className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full bg-white/20" />
            ))}
          </span>
          <span className="flex h-6 w-60 items-center rounded-full bg-white/[0.05] px-3">
            <span
              className={cn(address.className, 'flex items-center gap-1.5 text-[12px] text-white/70', stage >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}
              style={address.style}
            >
              <Icon d={ICONS.lock} className="size-3.5 text-emerald-300" />
              yourbusiness.com.au
            </span>
          </span>
        </div>

        <div className="relative h-[340px]">
          {/* The plan: the pages and how they connect. */}
          <div className={cn(plan.className, 'absolute inset-0', page ? 'scale-[0.97] opacity-0' : 'scale-100 opacity-100')} style={plan.style}>
            <svg className="absolute inset-0 size-full" viewBox="0 0 480 340" fill="none">
              <path d={BRANCHES} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
            </svg>
            {SITEMAP.map((node) => (
              <span
                key={node.label}
                className="absolute flex h-9 items-center justify-center rounded-lg border border-white/15 bg-night text-[13px] text-white/80"
                style={{ left: node.x, top: node.y, width: node.w }}
              >
                {node.label}
              </span>
            ))}
            {LEAVES.map((leaf) => (
              <span
                key={leaf.x}
                className="absolute flex h-7 w-[52px] items-center justify-center rounded-md border border-white/10 bg-night"
                style={{ left: leaf.x, top: leaf.y }}
              >
                <span className={`${bar} h-1.5 w-7 bg-white/15`} />
              </span>
            ))}
          </div>

          {/* The page: a wireframe first, then styled in place. */}
          <div className={cn(wire.className, 'absolute inset-0 p-5', page ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0')} style={wire.style}>
            <div className="flex items-center gap-3">
              <span className={cn(recolour, 'size-6 rounded-md', styled ? 'bg-emerald-400' : 'bg-white/15')} />
              <span className={`${bar} h-2 w-12 bg-white/15`} />
              <span className={`${bar} h-2 w-10 bg-white/10`} />
              <span className={`${bar} h-2 w-14 bg-white/10`} />
              <span
                className={cn(
                  recolour,
                  'ml-auto h-7 w-20 rounded-full border',
                  styled ? 'border-transparent bg-bone' : 'border-white/25 bg-transparent'
                )}
              />
            </div>

            <div className="mt-6 grid grid-cols-[1fr_190px] gap-5">
              <div>
                <span className={cn(recolour, bar, 'h-4 w-[92%]', styled ? 'bg-bone' : 'bg-white/15')} />
                <span className={cn(recolour, bar, 'mt-2.5 h-4 w-[68%]', styled ? 'bg-bone' : 'bg-white/15')} />
                <span className={`${bar} mt-5 h-2 w-[88%] bg-white/15`} />
                <span className={`${bar} mt-2 h-2 w-[70%] bg-white/15`} />
                <span
                  className={cn(
                    recolour,
                    'mt-6 block h-8 w-28 rounded-full border',
                    styled ? 'border-transparent bg-emerald-400' : 'border-white/25 bg-transparent'
                  )}
                />
              </div>
              <div className="relative h-[134px] overflow-hidden rounded-xl border border-white/10">
                {/* A wireframe's image placeholder, a box with a cross, gives way to the picture. */}
                <svg
                  className={cn(recolour, 'absolute inset-0 size-full', styled ? 'opacity-0' : 'opacity-100')}
                  viewBox="0 0 190 134"
                  preserveAspectRatio="none"
                  fill="none"
                >
                  <path d="M0 0L190 134M190 0L0 134" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                </svg>
                <div className={cn(recolour, 'absolute inset-0 bg-white/[0.05]', styled ? 'opacity-100' : 'opacity-0')}>
                  <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full text-white/15" viewBox="0 0 100 50" preserveAspectRatio="none" fill="currentColor">
                    <path d="M0 50 L30 18 L48 34 L66 12 L100 44 L100 50 Z" />
                  </svg>
                  <span className="absolute top-[20%] right-[22%] size-4 rounded-full bg-emerald-400/80" />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2 rounded-xl border border-white/10 p-3">
                  <span className={cn(recolour, 'block size-5 rounded-md', styled ? 'bg-emerald-400/25' : 'border border-white/15')} />
                  <span className={`${bar} h-2 w-[80%] bg-white/20`} />
                  <span className={`${bar} h-1.5 w-[60%] bg-white/10`} />
                </div>
              ))}
            </div>
          </div>

          {/* The cursor travels to the prototype's button, then a ring marks the press. */}
          <svg
            className={cn(
              'absolute top-0 left-0 size-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-[translate,opacity]',
              stage === 1
                ? 'translate-x-[96px] translate-y-[178px] opacity-100 duration-[1000ms] ease-[var(--ease-smooth)]'
                : 'translate-x-[330px] translate-y-[300px] opacity-0 duration-200 ease-[var(--ease-out)]'
            )}
            style={{ transitionDelay: stage === 1 ? `${ENTER_AFTER + 200}ms` : '0ms' }}
            viewBox="0 0 20 20"
          >
            <path d="M3 2l13 7.5-6 1.2L7 17z" fill="#f4f5f2" stroke="#0a0b0a" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          {stage === 1 && <span className="absolute top-[162px] left-[79px] size-10 rounded-full border-2 border-emerald-300 animate-[build-press_600ms_1.2s_ease-out_both]" />}
        </div>
      </div>

      {/* The build: its code alongside, typed line by line. */}
      <div
        className={cn(inkCard, code.className, 'absolute right-3 bottom-3 w-[216px] p-4', stage === 2 ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0')}
        style={code.style}
      >
        <span className={`${bar} mb-3 h-1.5 w-14 bg-white/25`} />
        <div className="space-y-2">
          {CODE.map(([indent, parts], row) => {
            const line = part(stage === 2, 260 + row * 60);
            return (
              <span
                key={row}
                className={cn(line.className, 'flex gap-1.5', stage === 2 ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_100%_0_0)]')}
                style={{ ...line.style, paddingLeft: indent * 14 }}
              >
                {parts.map((piece) => (
                  <span key={piece} className={cn(bar, 'h-2', piece)} />
                ))}
              </span>
            );
          })}
        </div>
      </div>

      {/* Live: two versions of the page tested against each other, B pulling ahead. */}
      <div
        className={cn(inkCard, test.className, 'absolute bottom-3 left-3 w-[228px] space-y-3 p-4', stage >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0')}
        style={test.style}
      >
        {[
          { label: 'A', fill: 'w-[52%] bg-white/35' },
          { label: 'B', fill: 'w-[86%] bg-emerald-400' },
        ].map((row, i) => {
          const fill = part(stage >= 3, 450 + i * 150);
          return (
            <div key={row.label} className="flex items-center gap-3">
              <span className="w-3 text-[12px] font-semibold text-white/70">{row.label}</span>
              <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <span
                  className={cn(fill.className, 'absolute inset-y-0 left-0 origin-left rounded-full', row.fill, stage >= 3 ? 'scale-x-100' : 'scale-x-0')}
                  style={fill.style}
                />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* AI: the team's tasks with the ones worth automating found, then the flow drawn in outline, then
   built into the tools they use, then running, with a person checking what needs judgement. */

const TASKS = [
  { label: 'Copy enquiries into the CRM', found: true },
  { label: 'Chase unpaid invoices', found: true },
  { label: 'Book follow-up calls', found: false },
  { label: 'Sort the shared inbox', found: true },
  { label: 'Update the weekly report', found: false },
];

const FLOW = [
  { label: 'Enquiry', icon: ICONS.mail },
  { label: 'Read', icon: ICONS.read },
  { label: 'Route', icon: ICONS.route },
  { label: 'Reply', icon: ICONS.reply },
];
const TOOLS = ['Slack', 'CRM', 'ERP', 'Your tools'];
// In the window's body (480 by 340): four nodes 84 wide with 40 between them, from x 12, centres at
// 54, 178, 302 and 426. The flow sits at y 40 once built (centred, 98px lower, while drawn in outline),
// the tools at 176, and the running dashboard from 128 down.
const NODE_X = [12, 136, 260, 384];
const LINKS = [96, 220, 344];

function AiBuild({ stage }: { stage: number }) {
  const built = stage >= 2;
  const audit = swap(stage === 0);
  const flow = swap(stage >= 1);
  const running = swap(stage === 3);
  return (
    <div className="relative size-full">
      {/* One window for all four states, as the website has its browser, so the automation is built
          inside it rather than replacing it. */}
      <div className={cn(card, 'absolute inset-0 overflow-hidden bg-night')}>
        <div className="flex h-11 items-center gap-3 border-b border-white/10 px-4">
          <span className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full bg-white/20" />
            ))}
          </span>
          <span className={`${bar} h-2 w-32 bg-white/15`} />
        </div>

        <div className="relative h-[340px]">
          {/* The audit: the team's tasks, the ones automation can take marked one by one. */}
          <div
            className={cn(audit.className, 'absolute inset-0 space-y-2.5 p-5', stage === 0 ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-0')}
            style={audit.style}
          >
            {TASKS.map((task, i) => {
              const marked = stage === 0 && task.found;
              const delay = { transitionDelay: marked ? `${240 + i * 120}ms` : '0ms' };
              return (
                <div
                  key={task.label}
                  style={delay}
                  className={cn(
                    recolour,
                    'flex h-[50px] items-center gap-3 rounded-xl border px-4',
                    marked ? 'border-emerald-300/30 bg-emerald-400/[0.08]' : 'border-white/10 bg-white/[0.02]'
                  )}
                >
                  <span className="size-4 rounded-[5px] border border-white/25" />
                  <span style={delay} className={cn(recolour, 'text-[14px]', marked ? 'text-bone' : 'text-white/60')}>
                    {task.label}
                  </span>
                  {task.found && (
                    <span style={delay} className={cn(recolour, 'ml-auto text-emerald-300', marked ? 'opacity-100' : 'opacity-0')}>
                      <Icon d={ICONS.spark} className="size-5" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* The flow: drawn in outline in the middle, then built (solid) and lifted to make room for the tools. */}
          <div
            className={cn(
              flow.className,
              'absolute inset-x-0 top-10 h-16',
              stage === 0 && 'translate-y-[98px] opacity-0',
              stage === 1 && 'translate-y-[98px] opacity-100',
              built && 'translate-y-0 opacity-100'
            )}
            style={flow.style}
          >
            <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 480 64" fill="none">
              {LINKS.map((x) => (
                <path key={x} d={`M${x} 32H${x + 40}`} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeDasharray="4 4" />
              ))}
            </svg>
            {LINKS.map((x, i) => {
              const draw = part(built, 120 + i * 120);
              return (
                <span
                  key={x}
                  className={cn(draw.className, 'absolute top-[31px] h-0.5 w-10 origin-left rounded-full bg-emerald-300', built ? 'scale-x-100' : 'scale-x-0')}
                  style={{ ...draw.style, left: x }}
                />
              );
            })}
            {/* While it runs, work passes along the flow a few times. */}
            {stage === 3 &&
              LINKS.map((x, i) => (
                <span
                  key={x}
                  className="absolute top-[29px] size-1.5 rounded-full bg-bone animate-[build-flow_1.6s_ease-in-out_3_both]"
                  style={{ left: x, animationDelay: `${600 + i * 260}ms` }}
                />
              ))}
            {FLOW.map((node, i) => {
              const delay = { transitionDelay: built ? `${i * 120}ms` : '0ms' };
              return (
                <span
                  key={node.label}
                  className={cn(
                    recolour,
                    'absolute top-0 flex h-16 w-[84px] flex-col items-center justify-center gap-1.5 rounded-xl border',
                    built ? 'border-solid border-white/15 bg-white/[0.05]' : 'border-dashed border-white/30 bg-night'
                  )}
                  style={{ ...delay, left: NODE_X[i] }}
                >
                  <span className={cn(recolour, built ? 'text-emerald-300' : 'text-white/45')} style={delay}>
                    <Icon d={node.icon} className="size-5" />
                  </span>
                  <span className="text-[12px] text-white/75">{node.label}</span>
                </span>
              );
            })}
          </div>

          {/* The tools it is built into, each joined to its step a moment before it arrives. The
              joins stay while it runs, feeding the dashboard; the tiles make way for it. */}
          {TOOLS.map((tool, i) => {
            const drop = part(built, 220 + i * 80);
            const tile = swap(stage === 2, 180 + i * 80);
            return (
              <div key={tool}>
                <span
                  className={cn(drop.className, 'absolute top-[104px] h-[72px] w-px origin-top bg-emerald-300/40', built ? 'scale-y-100' : 'scale-y-0')}
                  style={{ ...drop.style, left: NODE_X[i] + 42 }}
                />
                <span
                  className={cn(
                    tile.className,
                    card,
                    'absolute top-[176px] flex h-14 w-[84px] items-center justify-center rounded-xl text-[13px] text-white/80',
                    stage === 2 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                  )}
                  style={{ ...tile.style, left: NODE_X[i] }}
                >
                  {tool}
                </span>
              </div>
            );
          })}

          {/* Running: each job ticked off as it completes, one checked by a person, and the volume growing. */}
          <div
            className={cn(
              inkCard,
              running.className,
              'absolute inset-x-3 top-[128px] bottom-3 grid grid-cols-[1fr_140px] gap-4 p-4',
              stage === 3 ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            )}
            style={running.style}
          >
            <div className="space-y-2.5">
              {[0, 1, 2, 3].map((row) => {
                const person = row === 2;
                const tick = part(stage === 3, 300 + row * 120);
                return (
                  <div key={row} className="flex h-8 items-center gap-3 rounded-lg border border-white/10 px-3">
                    <span
                      style={tick.style}
                      className={cn(
                        tick.className,
                        'flex size-5 items-center justify-center rounded-full',
                        person ? 'border border-emerald-300/60 text-emerald-300' : 'bg-emerald-400 text-night',
                        stage === 3 ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                      )}
                    >
                      <Icon d={person ? ICONS.person : ICONS.tick} className="size-3" />
                    </span>
                    <span className={`${bar} h-2 flex-1 bg-white/20`} />
                    <span className={`${bar} h-2 w-8 bg-white/10`} />
                  </div>
                );
              })}
            </div>
            <div className="flex items-end gap-2 border-l border-white/10 pl-4">
              {[34, 44, 52, 66, 80, 100].map((h, i) => {
                const grow = part(stage === 3, 320 + i * 60);
                return (
                  <span
                    key={h}
                    className={cn(grow.className, 'flex-1 origin-bottom rounded-t-md', i > 3 ? 'bg-emerald-400' : 'bg-white/20', stage === 3 ? 'scale-y-100' : 'scale-y-0')}
                    style={{ ...grow.style, height: `${h}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Content ──────────────────────────────────────────────────────── */

const disciplines: Discipline[] = [
  {
    id: 'services-web',
    name: 'Web development',
    title: 'Bespoke websites that convert and scale.',
    desc: 'From high-converting landing pages to complex web applications, we build digital experiences that rank, engage and drive revenue, engineered for performance from the ground up.',
    steps: [
      {
        title: 'Plan what the site must do',
        text: 'We look at how people find you now, map the path they take to get in touch, and agree what success looks like in numbers (your KPIs) before any design starts.',
      },
      {
        title: 'See it before it’s built',
        text: 'You click through a working design of the site before we build it, so changing your mind is cheap: pixel-perfect UI and interactive prototypes.',
      },
      {
        title: 'Built fast, and built to be found',
        text: 'The site loads quickly and is ready for search from day one: production-grade React, Next.js and headless CMS builds, tuned for Core Web Vitals and SEO.',
      },
      {
        title: 'Launch, then keep improving',
        text: 'Every change goes out tested and automatically (CI/CD), then we improve the site from what real visitors do, with live analytics and A/B tests.',
      },
    ],
    note: 'Every site ships with responsive design across all breakpoints and SEO-ready architecture. No shortcuts.',
    capabilities: 'Rapid prototyping, React & Next.js export, cloud-native delivery and performance analytics.',
    Visual: WebBuild,
  },
  {
    id: 'services-ai',
    name: 'AI automation',
    title: 'Intelligent automation that works while you sleep.',
    desc: 'We design and deploy AI-powered workflows that eliminate busywork, reduce errors and free your team to focus on high-value decisions, not data entry.',
    steps: [
      {
        title: 'Find the work worth handing over',
        text: 'We find the manual, repetitive tasks taking up your team’s time, and pick out the ones automation can take off their hands.',
      },
      {
        title: 'Design it around your data',
        text: 'Each automation is planned around the information you already keep, from reading documents to sending every enquiry to the right person: custom AI pipelines.',
      },
      {
        title: 'Plugged into the tools you use',
        text: 'It runs inside the software your team already works in (Slack, your CRM, your ERP or your own internal tools), production-ready from the day it goes live.',
      },
      {
        title: 'Watched, and grown with you',
        text: 'We track how every workflow performs, a person checks anything that needs judgement (human-in-the-loop), and we scale it up as your business grows.',
      },
    ],
    capabilities: 'AI workflow design and enterprise security.',
    Visual: AiBuild,
  },
];

/* ─── A discipline, built along as it scrolls ──────────────────────── */

/**
 * One discipline as a build-along: the picture holds on screen (beside the copy on desktop, pinned
 * under the nav on phones and tablets) and moves to the next state as each step scrolls past, the
 * pattern of the giveaway's "What the winner gets". The states change through CSS transitions on
 * translate, scale, opacity and clip-path: a leaving layer clears in 200ms before the next arrives, so
 * two states are never legible at once. Under reduced motion they swap in one frame.
 */
function DisciplineBuild({ discipline, wide }: { discipline: Discipline; wide: boolean }) {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const fit = useFitScale(frame, CANVAS_WIDTH);
  const stage = useScrollStage(root, wide ? '-58% 0px -42% 0px' : '-78% 0px -22% 0px');
  const { Visual } = discipline;

  return (
    <article ref={root} aria-labelledby={discipline.id} className="grid grid-cols-1 gap-x-8 lg:grid-cols-12">
      <div className="relative z-20 lg:col-span-5 lg:row-start-1">
        <Subheading
          id={discipline.id}
          tone="night"
          className="font-stretch-semi-expanded text-[1.75rem] tracking-[-0.02em] sm:text-[2.25rem]"
        >
          {discipline.name}
        </Subheading>
        <Lead tone="night" className="mt-4 text-white/85">
          {discipline.title}
        </Lead>
        <Body tone="night" className="mt-4 max-w-[52ch]">
          {discipline.desc}
        </Body>
      </div>

      {/* The picture. On phones and tablets it pins under the nav on the night ground, which fills the
          band behind the nav above it and fades out over 48px below it, so the steps slip under its edge
          and the aurora below has no hard line. */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative top-[5.5rem] z-10 -mx-6 mt-10 self-start bg-night px-6 pt-5 pb-4 [@media(min-height:540px)]:sticky',
          'before:absolute before:inset-x-0 before:bottom-full before:h-[5.5rem] before:bg-night',
          'after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-linear-to-b after:from-night after:to-transparent',
          'lg:sticky lg:top-[max(7rem,calc(50svh-15.25rem))] lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:mt-0 lg:bg-transparent lg:p-0 lg:before:hidden lg:after:hidden'
        )}
      >
        <div ref={frame} className="relative mx-auto aspect-[5/4] w-full max-w-[45svh] lg:max-w-[38rem]">
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT, transform: `scale(${fit})` }}
          >
            <Visual stage={stage} />
          </div>
        </div>
      </div>

      {/* The steps, one at a time so the picture has time to change. On desktop the steps not being
          read step back to white/55, the floor for text on night. */}
      <div className="lg:col-span-5 lg:row-start-2">
        <ol role="list">
          {discipline.steps.map((step, i) => {
            const dim = wide && stage !== i;
            const tone = 'transition-colors duration-500';
            return (
              <li
                key={step.title}
                data-stage={i}
                className="flex min-h-[calc(64svh-7.75rem)] flex-col justify-center py-8 lg:min-h-[46svh] lg:py-10"
              >
                <Subheading as="h4" tone="night" className={cn(tone, dim && 'text-white/55')}>
                  {step.title}
                </Subheading>
                <Body tone="night" className={cn(tone, 'mt-3 max-w-[46ch]', dim && 'text-white/55')}>
                  {step.text}
                </Body>
              </li>
            );
          })}
        </ol>
        <div className={cn('space-y-3 border-t pt-6', ruleTones.night)}>
          {discipline.note && (
            <Body tone="night" size="sm" className="max-w-[56ch]">
              {discipline.note}
            </Body>
          )}
          <Body tone="night" size="sm" className="max-w-[56ch]">
            <span className="font-medium text-bone">Capabilities: </span>
            {discipline.capabilities}
          </Body>
        </div>
      </div>
    </article>
  );
}

/* ─── Main Component ───────────────────────────────────────────────── */

export default function ServicesCardPeel() {
  const wide = useMediaQuery(DESKTOP);

  return (
    // overflow-clip, not hidden, so the pinned pictures can stick: hidden would make the band the
    // scroll container that sticky positions against.
    <NightBand as="section" id="services" aria-labelledby="services-heading" className="my-2 overflow-clip py-20 lg:py-28">
      <Container>
        <SectionHeading id="services-heading" tone="night">
          Two disciplines.
          <br />
          One seamless partner.
        </SectionHeading>

        <div className="mt-12 space-y-24 lg:mt-16 lg:space-y-32">
          {disciplines.map((discipline) => (
            <DisciplineBuild key={discipline.id} discipline={discipline} wide={wide} />
          ))}
        </div>
      </Container>
    </NightBand>
  );
}
