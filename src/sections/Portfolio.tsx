import { useRef, useState, useEffect, useId } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useRouteLink } from '../hooks/useRouteLink';
import { Container } from '../components/ui/Container';
import { NightBand } from '../components/ui/NightBand';
import { TextLink } from '../components/ui/TextLink';
import { ContainerScroll } from '../components/ui/container-scroll-animation';
import { Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { LoopVideo } from '../components/work/LoopVideo';
import { getWork, type WorkProject } from '../lib/work';

gsap.registerPlugin(ScrollTrigger);

/** Tailwind's lg: from here the iPad lies on its side under the title. */
const WIDE = '(min-width: 1024px)';

/**
 * The portfolio: each project's site settling on its hero in a device frame, with the way into its
 * case study. With `preload="idle"` (the home page) the clips download in the background once the
 * page has loaded, so they're ready by the time the visitor scrolls down. With `preload="near"`
 * (the giveaway page, where most visitors arrive from ads on phones) a clip downloads only once it
 * comes within a screen of view, so visitors who stop at the form never fetch it.
 */
export default function Portfolio({ preload = 'idle' }: { preload?: 'idle' | 'near' }) {
  const headerRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const [projects, setProjects] = useState<WorkProject[]>([]);
  const [loading, setLoading] = useState(true);
  const go = useRouteLink();
  const wide = useMediaQuery(WIDE);

  useEffect(() => {
    getWork()
      .then(setProjects)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // The projects arrive after the page's scroll triggers were measured: re-measure once
  // they're in, so the sections below this one reveal where they now sit.
  useEffect(() => {
    if (!loading) ScrollTrigger.refresh();
  }, [loading]);

  useGSAP(() => {
    if (!headerRef.current) return;
    gsap.from(headerRef.current.querySelectorAll('.port-anim'), {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: headerRef.current, start: 'top 85%', once: true },
    });
  }, [], headerRef);

  return (
    <section id="portfolio" aria-labelledby={headingId}>
      {/* Header on paper */}
      <div ref={headerRef} className="mx-4 pt-20 pb-14 lg:pt-28 lg:pb-20">
        <Container>
          <SectionHeading id={headingId} className="port-anim max-w-[20ch]">
            Projects that speak for themselves.
          </SectionHeading>
          <Lead className="port-anim mt-5">
            A curated selection of work that showcases our commitment to craft, innovation,
            and measurable results.
          </Lead>
        </Container>
      </div>

      {/* Showcase: the night band */}
      <NightBand as="div" glow={0.7} className="mb-4 py-8">
        {loading && (
          <div className="flex justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          </div>
        )}
        {!loading && projects.length === 0 && (
          <Container className="py-32">
            <Lead tone="night">New work coming soon.</Lead>
          </Container>
        )}
        {/* Each project: the title and the way into its case study, and under them the site's
            intro settling on its hero, played once in an iPad tilting flat as it scrolls in.
            Phones and tablets show the iPad upright with the upright clip; from lg it lies on its
            side with the sideways clip, when the project has one. Without card clips it’s the
            laptop frame and the hero video. When the clips download is set by `preload`, above. */}
        {projects.map((project) => {
          const href = `/work/${project.slug}`;
          const card = project.cardVideo;
          const sideways = card ? project.cardVideoLandscape : undefined;
          const clip = card ? (wide && sideways ? sideways : card) : project.video;
          return (
            <article key={project.slug}>
              <ContainerScroll
                device={card ? 'tablet' : 'laptop'}
                landscape={Boolean(sideways)}
                titleComponent={
                  <>
                    <Subheading tone="night">{project.title}</Subheading>
                    <Lead tone="night" className="mt-3">
                      {project.description}
                    </Lead>
                    <TextLink href={href} tone="night" arrow onClick={go(href)} className="mt-3">
                      See the case study
                    </TextLink>
                  </>
                }
              >
                <LoopVideo
                  key={clip.src}
                  video={clip}
                  orientation={card ? 'landscape' : 'auto'}
                  label={`the ${project.title} site`}
                  once
                  preloadInBackground={preload === 'idle'}
                  preloadWhenNear={preload === 'near'}
                  link={{ href, onClick: go(href) }}
                  className="absolute inset-0"
                  controls={false}
                />
              </ContainerScroll>
            </article>
          );
        })}
      </NightBand>
    </section>
  );
}
