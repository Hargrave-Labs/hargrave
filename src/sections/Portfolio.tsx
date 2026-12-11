import { useRef, useState, useEffect, useId } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '../hooks/useGSAP';
import { Container } from '../components/ui/Container';
import { NightBand } from '../components/ui/NightBand';
import { ContainerScroll } from '../components/ui/container-scroll-animation';
import { Eyebrow, Lead, SectionHeading, Subheading } from '../components/ui/Typography';
import { getPortfolioProjects, type PortfolioProject } from '../lib/sanity';
import { cn, focusRing } from '../lib/utils';

gsap.registerPlugin(ScrollTrigger);

/**
 * A project's live site in the device frame. It fades in over the frame's zinc screen once
 * it has loaded, so the frame never shows a blank white box while the site boots.
 */
function ProjectPreview({ project }: { project: PortfolioProject }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <iframe
      src={project.websiteUrl}
      title={project.title}
      onLoad={() => setLoaded(true)}
      className={cn(
        'h-full w-full pointer-events-none bg-white transition-opacity duration-500 ease-[var(--ease-out)]',
        loaded ? 'opacity-100' : 'opacity-0'
      )}
      loading="lazy"
      tabIndex={-1}
      sandbox="allow-scripts allow-same-origin"
    />
  );
}

export default function Portfolio() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPortfolioProjects()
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
          <Eyebrow className="port-anim">Selected Work</Eyebrow>
          <SectionHeading id={headingId} className="port-anim mt-4 max-w-[20ch]">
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
        {projects.map((project) => (
          <a
            key={project._id}
            href={project.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('block rounded-[2.5rem] active:transform-none', focusRing, 'focus-visible:-outline-offset-8')}
          >
            <ContainerScroll
              titleComponent={
                <>
                  <Subheading tone="night">{project.title}</Subheading>
                  <Lead tone="night" className="mt-3">
                    {project.description}
                  </Lead>
                </>
              }
            >
              <ProjectPreview project={project} />
            </ContainerScroll>
          </a>
        ))}
      </NightBand>
    </section>
  );
}
