import { useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { CTABanner } from '../components/sections/CTABanner';
import { IntroOverlay } from '../components/IntroOverlay';
import { PageHead } from '../components/PageHead';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Services from '../sections/ServicesCardPeel';
import Portfolio from '../sections/Portfolio';
import Faq from '../sections/Faq';
import Contact from '../sections/Contact';

export default function Home() {
  const [introDone, setIntroDone] = useState(
    () =>
      sessionStorage.getItem('hl-intro') === '1' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  // Kept mounted through its own exit (curtain-lift) animation: `introDone` flips
  // as soon as the lift starts (to hand off to the hero timeline), which would
  // otherwise cause React to unmount the overlay before the lift is visible.
  const [showIntro, setShowIntro] = useState(() => !introDone);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <PageHead
        path="/"
        title="Hargrave Labs | Websites and AI Automation, Perth and Melbourne"
        description="Hargrave Labs designs fast websites and builds AI automations for tradies and small businesses in Perth and Melbourne. Book a free 30-min call."
      />
      {showIntro && (
        <IntroOverlay
          onComplete={() => setIntroDone(true)}
          onExited={() => setShowIntro(false)}
        />
      )}
      <Navbar />
      <main className="flex-1">
        <Hero introReady={introDone} />
        <About />
        <Services />
        <Portfolio />
        <Faq />
        <CTABanner />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
