import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../config/site';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Action } from '../components/ui/Action';
import { Container } from '../components/ui/Container';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { Body, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { subheadingClasses } from '../components/ui/system';
import { DesktopFrame, PhoneFrame } from '../components/work/DeviceFrame';
import { LoopVideo } from '../components/work/LoopVideo';
import { useGSAP } from '../hooks/useGSAP';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useRouteLink } from '../hooks/useRouteLink';
import { cn, isPlainClick, scrollToSection } from '../lib/utils';
import { getWork, type WorkProject } from '../lib/work';
import NotFound from './NotFound';

gsap.registerPlugin(ScrollTrigger);

const SITE = 'https://hargravelabs.com';
/** Below Tailwind's md: the walk through shows each part on a phone only. */
const PHONE = '(max-width: 767px)';

// The night floor under the hero's title, fading in over the 12rem above it. The usual floor
// leaves a trace of the clip showing through; 'solid' (WorkProject.heroFloor) is full night, for
// a clip whose own headline and buttons would ghost through behind the title.
const TITLE_FLOOR = {
  usual: 'bg-[linear-gradient(to_bottom,rgba(4,6,5,0)_0,rgba(4,6,5,0.78)_7rem,rgba(4,6,5,0.96)_11rem,rgba(4,6,5,0.97)_100%)]',
  solid: 'bg-[linear-gradient(to_bottom,rgba(4,6,5,0)_0,rgba(4,6,5,0.8)_7rem,rgba(4,6,5,1)_11rem,rgba(4,6,5,1)_100%)]',
};

// The hero's legibility scrim over the clip: a dark floor under the title (bottom-left) that
// clears towards the top right, so the site in the clip stays visible above the text.
const VIDEO_SCRIM =
  'linear-gradient(to top, rgba(4,6,5,0.94) 0%, rgba(4,6,5,0.8) 22%, rgba(4,6,5,0.35) 46%, rgba(4,6,5,0) 64%), ' +
  'linear-gradient(100deg, rgba(4,6,5,0.55) 0%, rgba(4,6,5,0) 55%), ' +
  'linear-gradient(to bottom, rgba(4,6,5,0.72) 0%, rgba(4,6,5,0.3) 9%, rgba(4,6,5,0) 20%)';

/** Sets a <meta> or <link> attribute while the page is open, and puts the old value back after. */
function useHeadValue(selector: string, attr: 'content' | 'href', value: string | undefined) {
  useEffect(() => {
    const el = document.head.querySelector(selector);
    if (!el || value === undefined) return;
    const previous = el.getAttribute(attr);
    el.setAttribute(attr, value);
    return () => {
      if (previous !== null) el.setAttribute(attr, previous);
    };
  }, [selector, attr, value]);
}

/** The case study's title, description, canonical address and link preview. */
function usePageHead(project: WorkProject | undefined) {
  const title = project ? `${project.title} case study | ${siteConfig.name}` : undefined;
  const url = project ? `${SITE}/work/${project.slug}` : undefined;
  const poster = project ? new URL(project.video.poster, SITE).href : undefined;

  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);

  useHeadValue('meta[name="description"]', 'content', project?.description);
  useHeadValue('link[rel="canonical"]', 'href', url);
  useHeadValue('meta[property="og:url"]', 'content', url);
  useHeadValue('meta[property="og:title"]', 'content', title);
  useHeadValue('meta[property="og:description"]', 'content', project?.description);
  useHeadValue('meta[property="og:image"]', 'content', poster);
  useHeadValue('meta[property="og:image:width"]', 'content', project ? '1600' : undefined);
  useHeadValue('meta[property="og:image:height"]', 'content', project ? '1000' : undefined);
  useHeadValue('meta[property="og:image:alt"]', 'content', project ? `The ${project.title} website.` : undefined);
}

/** A label and its sentence, three to a row: the facts under the brief, the notes on the theme. */
function NoteList({ notes, tone }: { notes: WorkProject['facts']; tone: 'paper' | 'night' }) {
  if (!notes.length) return null;
  return (
    <dl
      data-reveal-group
      className={cn(
        'mt-14 grid grid-cols-1 gap-x-8 gap-y-8 border-t pt-10 sm:grid-cols-3 lg:mt-20',
        tone === 'paper' ? 'border-zinc-200' : 'border-white/10'
      )}
    >
      {notes.map((note) => (
        <div key={note.label} data-reveal>
          <dt className={cn(subheadingClasses.sm, tone === 'paper' ? 'text-ink' : 'text-bone')}>{note.label}</dt>
          <dd
            className={cn(
              'mt-2 max-w-[42ch] text-sm leading-relaxed text-pretty',
              tone === 'paper' ? 'text-zinc-600' : 'text-white/65'
            )}
          >
            {note.text}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function CaseStudy() {
  const { slug = '' } = useParams();
  const [projects, setProjects] = useState<WorkProject[] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const go = useRouteLink();
  // On a phone each part of the walk through is shown on a phone only: the laptop recording
  // isn't mounted at all, so neither it nor its poster is downloaded. From md, both side by side.
  const phone = useMediaQuery(PHONE);
  const briefId = useId();
  const themeId = useId();
  const walkId = useId();
  const nextId = useId();

  useEffect(() => {
    let live = true;
    getWork()
      .then((list) => live && setProjects(list))
      .catch(() => live && setProjects([]));
    return () => {
      live = false;
    };
  }, []);

  // A new case study (arriving, or "Next" from the last one) starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const index = projects?.findIndex((p) => p.slug === slug) ?? -1;
  const project = index >= 0 ? projects![index] : undefined;
  const next = projects && projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  usePageHead(project);

  // The hero arrives once, the title rising from behind its mask and the rest following. Below
  // it nothing waits hidden: each group is there as it enters and only rises a few pixels.
  useGSAP(
    () => {
      if (!project) return;
      gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .from('.cs-line', { yPercent: 110, duration: 0.95, ease: 'expo.out' })
        .from('.cs-sub', { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.5');
      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        gsap.from(group.querySelectorAll('[data-reveal]'), {
          y: 24,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top bottom', once: true },
        });
      });
    },
    [project?.slug],
    root
  );

  if (projects === null) return <div className="min-h-screen bg-surface" />;
  if (!project) return <NotFound />;

  const toWalkthrough = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isPlainClick(e) && scrollToSection('#walkthrough')) e.preventDefault();
  };

  return (
    <div ref={root} className="flex min-h-screen flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        {/* Hero: the site loading and settling into its own hero, edge to edge, with the
            title on a dark floor at the bottom left. */}
        <section
          aria-labelledby="case-study-heading"
          data-ground="night"
          className="relative isolate mx-2 mt-2 flex min-h-[calc(100svh-1rem)] flex-col overflow-hidden rounded-[2rem] bg-night sm:mx-4 sm:mt-4 sm:min-h-[calc(100svh-2rem)] sm:rounded-[2.5rem]"
          style={{ colorScheme: 'dark' }}
        >
          <LoopVideo
            key={project.slug}
            video={project.video}
            label={`the ${project.title} site`}
            eager
            once
            // No z-index on the wrapper, so the control can rise above the scrims and the title.
            // Raised 9% so the hero's edge trims the client site's own nav, which would only
            // ever show half-hidden behind ours.
            className="absolute inset-x-0 -top-[9%] bottom-0 h-auto"
            controlClassName="z-20 right-5 bottom-5 sm:right-7 sm:bottom-7 lg:right-9 lg:bottom-9"
          />
          <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: VIDEO_SCRIM }} />

          <Container className="hero-fit pointer-events-none relative z-10 flex w-full flex-1 flex-col justify-end px-8 sm:px-6 lg:px-8">
            {/* Room on the right for the clip's pause control on phones. */}
            <div className="pointer-events-auto relative max-w-[56rem] pr-14 sm:pr-20">
              {/* The title would land on the clip's own headline, wherever the screen puts it:
                  a floor of night that follows the words, fading out 12rem above them. The hero
                  clips it to its rounded edge. */}
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute -inset-x-[100vw] -top-48 -bottom-[100svh] -z-10',
                  TITLE_FLOOR[project.heroFloor ?? 'usual']
                )}
              />
              <h1 id="case-study-heading" className="work-title display-heading text-bone">
                <span className="block overflow-hidden pb-[0.06em]">
                  <span className="cs-line inline-block">{project.title}</span>
                </span>
              </h1>
              <Lead tone="night" className="cs-sub hero-squeeze mt-[clamp(0.75rem,2.5svh,1.5rem)] md:text-xl">
                {project.description}
              </Lead>
              <div className="cs-sub mt-[clamp(0.75rem,3svh,1.75rem)] flex flex-wrap items-center gap-x-8">
                <TextLink href="#walkthrough" tone="night" arrow onClick={toWalkthrough}>
                  See how it works
                </TextLink>
                {project.liveUrl && (
                  <TextLink href={project.liveUrl} tone="night" target="_blank" rel="noopener noreferrer">
                    Visit the live site<span className="sr-only"> (opens in a new tab)</span>
                  </TextLink>
                )}
              </div>
            </div>
          </Container>
        </section>

        {/* The brief, on paper: what the client needed, then what we built. */}
        {project.brief.length > 0 && (
          <section aria-labelledby={briefId} className="mx-4 py-24 lg:py-32">
            <Container>
              <div data-reveal-group className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
                <SectionHeading id={briefId} data-reveal className="lg:col-span-5">
                  The brief
                </SectionHeading>
                <div data-reveal className="space-y-5 lg:col-span-6 lg:col-start-7">
                  {project.brief.map((p) => (
                    <Lead key={p} className="max-w-[60ch]">
                      {p}
                    </Lead>
                  ))}
                </div>
              </div>
              <NoteList notes={project.facts} tone="paper" />
            </Container>
          </section>
        )}

        {/* The design theme, in a night band: how it was chosen and why, then its parts. */}
        {project.theme.length > 0 && (
          <NightBand aria-labelledby={themeId} glow={0.75} className="py-20 lg:py-28">
            <Container>
              <div data-reveal-group className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
                <SectionHeading id={themeId} tone="night" data-reveal className="max-w-[14ch] lg:col-span-5">
                  Why it looks like this
                </SectionHeading>
                <div data-reveal className="space-y-5 lg:col-span-6 lg:col-start-7">
                  {project.theme.map((p) => (
                    <Lead key={p} tone="night" className="max-w-[60ch]">
                      {p}
                    </Lead>
                  ))}
                </div>
              </div>
              <NoteList notes={project.themeNotes} tone="night" />
            </Container>
          </NightBand>
        )}

        {/* The walk through: each part of the site, recorded at laptop and phone sizes, side by
            side at the same height; on a phone, the phone recording alone (or the laptop one
            for a part recorded only at laptop size). */}
        {project.chapters.length > 0 && (
          <section id="walkthrough" aria-labelledby={walkId} className="mx-4 scroll-mt-28 py-24 lg:py-32">
            <Container>
              <div data-reveal-group>
                <SectionHeading id={walkId} data-reveal>
                  A walk through the site
                </SectionHeading>
                <Lead data-reveal className="mt-5">
                  Recorded from the working site, on a laptop and on a phone.
                </Lead>
              </div>

              {project.chapters.map((chapter) => (
                <article
                  key={chapter.title}
                  aria-label={chapter.title}
                  data-reveal-group
                  className="mt-14 border-t border-zinc-200 pt-10 lg:mt-20 lg:pt-14"
                >
                  <div className="grid grid-cols-1 gap-x-8 gap-y-3 lg:grid-cols-12">
                    <Subheading data-reveal className="lg:col-span-5">
                      {chapter.title}
                    </Subheading>
                    <Body data-reveal className="max-w-[62ch] text-pretty lg:col-span-6 lg:col-start-7">
                      {chapter.body}
                    </Body>
                  </div>
                  {/* The phone frame's width keeps both screens the same height: a 16:10 screen
                      beside a 720 by 1558 one, less the frames' 26px of padding and border. */}
                  <div data-reveal className="@container mt-8 flex flex-col items-start gap-4 md:flex-row md:gap-6 lg:mt-10">
                    {!(phone && chapter.video.portraitSrc) && (
                      <DesktopFrame className="w-full md:max-w-[calc((100cqw-1.5rem-52px)/1.2888+26px)] md:min-w-0 md:flex-1">
                        <LoopVideo video={chapter.video} orientation="landscape" label={`${chapter.title}, on a laptop`} />
                      </DesktopFrame>
                    )}
                    {chapter.video.portraitSrc && (
                      <PhoneFrame className="w-[min(100%,15rem)] shrink-0 md:w-[calc((100cqw-1.5rem-52px)*0.2241+26px)]">
                        <LoopVideo video={chapter.video} orientation="portrait" label={`${chapter.title}, on a phone`} />
                      </PhoneFrame>
                    )}
                  </div>
                </article>
              ))}
            </Container>
          </section>
        )}

        {/* The close: one action, and the way on to the next case study. */}
        <NightBand aria-labelledby={nextId} className="mb-4 py-20 lg:py-28">
          <Container>
            <div data-reveal-group>
              <SectionHeading id={nextId} tone="night" data-reveal className="max-w-[18ch]">
                Have a site in mind?
              </SectionHeading>
              <Lead tone="night" data-reveal className="mt-5">
                Tell us about your business and we’ll show you how we’d approach it.
              </Lead>
              <div data-reveal className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
                <Action href="/#contact" tone="night" onClick={go('/#contact')}>
                  Get in touch
                </Action>
                {next && next.slug !== project.slug && (
                  <TextLink href={`/work/${next.slug}`} tone="night" arrow onClick={go(`/work/${next.slug}`)}>
                    Next: {next.title}
                  </TextLink>
                )}
              </div>
            </div>
          </Container>
        </NightBand>
      </main>

      {/* The page ends in a night band, so the footer drops its top hairline. */}
      <Footer className="border-t-0" />
    </div>
  );
}
