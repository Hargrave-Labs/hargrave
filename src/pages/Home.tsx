import { useRef, useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { CTABanner } from '../components/sections/CTABanner';
import { IntroOverlay } from '../components/IntroOverlay';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Services from '../sections/ServicesCardPeel';
import Portfolio from '../sections/Portfolio';
import Contact from '../sections/Contact';

// The first-visit intro: 'intro' while the wordmark shows, 'settling' while it shrinks into
// the hero (the hero's aurora is running underneath), 'settled' once the hero takes over.
type IntroPhase = 'intro' | 'settling' | 'settled';

// No intro on a repeat visit this session, under reduced motion, or when the visitor came
// for a section (/#portfolio): the page is theirs straight away.
const skipIntro = () =>
  sessionStorage.getItem('hl-intro') === '1' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  window.location.hash.length > 1;

export default function Home() {
  const [phase, setPhase] = useState<IntroPhase>(() => (skipIntro() ? 'settled' : 'intro'));
  // Kept mounted through its own fade: `phase` reaches 'settled' as the fade starts (to
  // start the hero's text reveal), which would otherwise unmount the overlay mid-fade.
  const [showIntro, setShowIntro] = useState(() => phase !== 'settled');
  const heroRef = useRef<HTMLElement>(null);
  const settled = phase === 'settled';

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {showIntro && (
        <IntroOverlay
          targetRef={heroRef}
          onSettle={() => setPhase('settling')}
          onComplete={() => setPhase('settled')}
          onExited={() => setShowIntro(false)}
        />
      )}
      <Navbar revealed={settled} />
      <main className="flex-1">
        <Hero sectionRef={heroRef} auroraReady={phase !== 'intro'} introReady={settled} />
        <About />
        <Services />
        <Portfolio />
        <CTABanner />
        <Contact />
      </main>
      {/* The contact band ends the page in night, so the footer drops its top hairline here. */}
      <Footer className="border-t-0" />
    </div>
  );
}
