import { useState } from 'react';
import { useHydrated } from '../hooks/useHydrated';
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
  // The intro depends on this browser's session and motion settings, which the
  // prerender can't know, so the prerendered HTML (and hydration) has no intro and a
  // held hero. The browser's answer takes over before the first paint (useHydrated).
  const hydrated = useHydrated();
  const [introDone, setIntroDone] = useState(
    () =>
      typeof window === 'undefined' ||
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
        title="Hargrave Labs | Websites and AI Automation Across Australia"
        description="Hargrave Labs builds custom websites and AI automations for tradies and small businesses across Australia. Websites from $0 upfront. Book a free 30-min call."
      />
      {hydrated && showIntro && (
        <IntroOverlay
          onComplete={() => setIntroDone(true)}
          onExited={() => setShowIntro(false)}
        />
      )}
      <Navbar />
      <main className="flex-1">
        <Hero introReady={hydrated && introDone} />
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
