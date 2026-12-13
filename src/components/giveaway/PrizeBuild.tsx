import { useEffect, useRef, useState } from 'react';
import { Body, Lead, SectionHeading, Subheading } from '../ui/Typography';
import { ruleTones } from '../ui/system';
import { previewDomain } from '../../lib/giveaway';
import { cn } from '../../lib/utils';

/** The prize, as the three things the winner gets. The words are the terms' own. */
const STAGES = [
  {
    figure: '5',
    unit: 'pages, custom built',
    text: 'A custom website of up to 5 pages, designed and built by Hargrave Labs, with the $500 setup fee covered.',
  },
  {
    title: 'Built for phones first',
    text: 'Built for phones first, fast to load, and set up so customers can call, quote or book.',
  },
  {
    figure: '3',
    unit: 'months free',
    text: 'The first 3 months of the $99/month plan free, with hosting and everything else in the plan included.',
  },
] as const;

const PAGES = ['Home', 'Services', 'About', 'Gallery', 'Contact'];

const bar = 'block rounded-full';
const DESKTOP = '(min-width: 1024px)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const isDesktop = () => window.matchMedia(DESKTOP).matches;
const isReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
// One easing for every change of state in the picture: it settles, it doesn't bounce.
const move = 'transition-[transform,opacity,clip-path] duration-[900ms] ease-[var(--ease-smooth)]';

/**
 * "What the winner gets", told as the site being built: first the website, then its phone version,
 * then the three free months. On desktop the picture holds beside the copy and changes as each part
 * of the prize scrolls past. On phones and tablets it scrolls with the page like any picture (pinned,
 * it covered the copy) and builds itself once when it comes into view. It carries the name the
 * visitor typed in the hero, or "Your Business" until they do. The changes are CSS transitions
 * (transform, opacity and clip-path only), so under reduced motion the states simply swap.
 */
export function PrizeBuild({ name, headingId }: { name: string; headingId: string }) {
  const root = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(isDesktop);
  // Under reduced motion, phones see the finished picture from the start.
  const [stage, setStage] = useState(() => (!isDesktop() && isReducedMotion() ? 2 : 0));
  const shown = name.trim() || 'Your Business';

  useEffect(() => {
    const query = window.matchMedia(DESKTOP);
    const update = () => {
      setWide(query.matches);
      if (!query.matches && isReducedMotion()) setStage(2);
    };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Desktop: the part of the prize crossing a line just below the middle of the screen is the one shown.
  useEffect(() => {
    if (!wide) return;
    const parts = root.current?.querySelectorAll<HTMLElement>('[data-stage]');
    if (!parts?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setStage(Number((entry.target as HTMLElement).dataset.stage));
        }
      },
      { rootMargin: '-58% 0px -42% 0px' }
    );
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, [wide]);

  // Phones and tablets: once most of the picture is on screen, it builds itself in turn, the phone
  // version and then the three months, about 4 s in all, once per visit.
  useEffect(() => {
    const el = picture.current;
    if (wide || !el || isReducedMotion()) return;
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        timers.push(
          window.setTimeout(() => setStage(1), 600),
          window.setTimeout(() => setStage(2), 2200)
        );
      },
      { threshold: 0.6 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [wide]);

  return (
    <div ref={root} className="grid grid-cols-1 gap-x-8 lg:grid-cols-12">
      <div className="lg:col-span-5 lg:row-start-1">
        <SectionHeading id={headingId}>What the winner gets</SectionHeading>
        <Lead className="mt-5">Everything a business needs to be found, trusted and booked online.</Lead>
      </div>

      {/* The picture: in the flow under the intro on phones and tablets, and held in the middle of
          the screen beside the copy on desktop. */}
      <div
        ref={picture}
        aria-hidden="true"
        className="pointer-events-none mt-10 lg:sticky lg:top-[max(7rem,calc(50svh-17rem))] lg:z-10 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start"
      >
        {/* Below desktop the website sets the picture's height: its type and spacing don't shrink
            with the width, so a fixed shape would let it spill onto the copy below. */}
        <div className="relative mx-auto w-full max-w-[38rem] lg:aspect-[10/8]">
          {/* The website. It steps back once the phone version arrives. */}
          <div
            className={cn(
              move,
              'relative w-[90%] origin-top-left overflow-hidden rounded-3xl bg-night lg:absolute lg:top-0 lg:left-0',
              stage > 0 && '-translate-x-[2%] scale-[0.88] opacity-80'
            )}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <span className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-2 rounded-full bg-white/20 sm:size-2.5" />
                ))}
              </span>
              <span className="flex h-6 min-w-0 flex-1 items-center rounded-full bg-white/[0.05] px-3 text-[11px] text-white/55 sm:h-7 sm:max-w-[16rem] sm:text-xs">
                <span className="truncate">{previewDomain(name.trim())}</span>
              </span>
            </div>
            <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="max-w-[45%] truncate text-[11px] font-semibold text-white/85 sm:text-xs">{shown}</span>
                <span className="ml-auto flex gap-2.5 sm:gap-3.5">
                  {PAGES.map((page, i) => (
                    <span
                      key={page}
                      className={cn('text-[9px] sm:text-[11px]', i === 0 ? 'text-white/85' : 'text-white/45', i > 2 && 'max-sm:hidden')}
                    >
                      {page}
                    </span>
                  ))}
                </span>
              </div>
              <div className="grid grid-cols-5 items-center gap-4 sm:gap-5">
                <div className="col-span-3">
                  <p className="line-clamp-2 text-[clamp(1.15rem,3.4vw,2.1rem)] leading-[1.04] font-semibold tracking-[-0.035em] [overflow-wrap:anywhere] text-bone">
                    {shown}
                  </p>
                  <span className={`${bar} mt-3 h-1.5 w-[84%] bg-white/15 sm:mt-4 sm:h-2`} />
                  <span className={`${bar} mt-2 h-1.5 w-[58%] bg-white/15 sm:h-2`} />
                  <span className="mt-4 inline-flex h-6 items-center rounded-full bg-bone px-3 text-[9px] font-medium text-night sm:mt-5 sm:h-8 sm:px-4 sm:text-[11px]">
                    Get a quote
                  </span>
                </div>
                <div className="relative col-span-2 aspect-[4/5] overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
                  <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full text-white/15" viewBox="0 0 100 50" preserveAspectRatio="none" fill="currentColor">
                    <path d="M0 50 L30 18 L48 34 L66 12 L100 44 L100 50 Z" />
                  </svg>
                  <span className="absolute top-[18%] right-[22%] size-3 rounded-full bg-emerald-400/80 sm:size-4" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-2 sm:space-y-2 sm:p-3">
                    <span className="block size-4 rounded-md border border-white/15 sm:size-5" />
                    <span className={`${bar} h-1.5 w-[80%] bg-white/25 sm:h-2`} />
                    <span className={`${bar} h-1 w-[60%] bg-white/12 sm:h-1.5`} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* The phone version, rising in front. Its three actions arrive one after another. */}
          <div
            className={cn(
              move,
              'absolute right-[3%] bottom-0 w-[38%] max-w-[13rem]',
              stage > 0 ? 'translate-y-0 opacity-100' : 'translate-y-[14%] opacity-0'
            )}
          >
            <div className="rounded-[1.75rem] border-[5px] border-ink bg-night p-1">
              <div className="space-y-2.5 rounded-[1.3rem] bg-white/[0.04] p-3">
                <span className="mx-auto block h-1 w-8 rounded-full bg-white/20" />
                <p className="line-clamp-2 text-[12px] leading-tight font-semibold tracking-[-0.02em] [overflow-wrap:anywhere] text-bone sm:text-[14px]">
                  {shown}
                </p>
                <span className={`${bar} h-1.5 w-[70%] bg-white/15`} />
                <span className="block aspect-[5/3] rounded-lg border border-white/10 bg-white/[0.05]" />
                <div className="flex flex-col gap-1.5 pt-1">
                  {['Call', 'Quote', 'Book'].map((label, i) => (
                    <span
                      key={label}
                      style={{ transitionDelay: stage > 0 ? `${450 + i * 140}ms` : '0ms' }}
                      className={cn(
                        move,
                        'flex h-6 items-center justify-center rounded-full text-[10px] font-medium sm:h-7 sm:text-[11px]',
                        i === 2 ? 'bg-emerald-400 text-night' : 'border border-white/20 text-white/80',
                        stage > 0 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                      )}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* The three free months, filling in turn, then the plan that follows. */}
          <div
            className={cn(
              move,
              'absolute bottom-[6%] left-[3%] w-[64%] rounded-2xl bg-ink p-3 sm:w-[54%] sm:p-5',
              stage > 1 ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            )}
          >
            <div className="flex gap-1.5">
              {[0, 1, 2].map((m) => (
                <span key={m} className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10 sm:h-2.5">
                  <span
                    style={{ transitionDelay: stage > 1 ? `${500 + m * 280}ms` : '0ms' }}
                    className={cn(move, 'absolute inset-0 origin-left rounded-full bg-emerald-400', stage > 1 ? 'scale-x-100' : 'scale-x-0')}
                  />
                </span>
              ))}
              <span className="h-2 flex-1 rounded-full border border-dashed border-white/25 sm:h-2.5" />
            </div>
            <div className="mt-2 flex gap-1.5 text-[9px] text-white/60 sm:mt-2.5 sm:text-xs">
              {['Month 1', 'Month 2', 'Month 3', '$99/month'].map((label) => (
                <span key={label} className="flex-1 truncate">
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* The copy: on desktop one part of the prize a screen, so the picture has time to change. */}
      <div className="lg:col-span-5 lg:row-start-2">
        {STAGES.map((part, i) => (
          <article
            key={part.text}
            data-stage={i}
            className={cn(
              'flex flex-col justify-center py-8 transition-opacity duration-500 lg:min-h-[72svh] lg:py-10',
              stage === i ? 'opacity-100' : 'opacity-100 lg:opacity-40'
            )}
          >
            {'figure' in part ? (
              <p className="flex items-baseline gap-3">
                <span className="text-[5rem] leading-none font-semibold tracking-[-0.06em] text-ink tabular-nums sm:text-[6.5rem]">
                  {part.figure}
                </span>
                <span className="text-base font-medium text-zinc-600">{part.unit}</span>
              </p>
            ) : (
              <Subheading className="text-[1.75rem] sm:text-[2.25rem]">{part.title}</Subheading>
            )}
            <Body className="mt-5 max-w-[44ch] text-zinc-700">{part.text}</Body>
          </article>
        ))}
        <p className={cn('max-w-[62ch] border-t pt-6 text-sm leading-relaxed font-light text-zinc-600', ruleTones.paper)}>
          <span className="font-medium text-ink">Not included: </span>
          Your domain name isn't part of the prize. After 3 months you can stay on the $99/month plan or cancel, with
          no lock-in.
        </p>
      </div>
    </div>
  );
}
