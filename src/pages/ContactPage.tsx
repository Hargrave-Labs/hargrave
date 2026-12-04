import { useEffect } from 'react';
import { siteConfig } from '../config/site';
import { Container } from '../components/ui/Container';
import { HLMark } from '../components/ui/HLMark';
import { PageHead } from '../components/PageHead';
import { CurrentYear } from '../components/CurrentYear';
import Contact from '../sections/Contact';

// The home page's contact section on its own URL, so pages other than the home
// page (the service pages) have a contact link that doesn't depend on #contact.
export default function ContactPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <PageHead
        path="/contact"
        title="Contact Hargrave Labs | Book a Free 30-Minute Call"
        description="Tell us about your business and book a free 30-minute call. We'll tell you what we'd build, what it involves and whether we're the right fit."
      />
      <header className="mx-4">
        <Container className="pt-10 pb-6">
          <a href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-zinc-900 tracking-[-0.03em]">
            <HLMark className="h-[0.95em]" />
            {siteConfig.name}
          </a>
        </Container>
      </header>

      <main className="flex-1">
        <Contact headingLevel="h1" />
      </main>

      <footer className="mx-4">
        <Container className="py-10 text-xs text-zinc-500">
          &copy; <CurrentYear /> {siteConfig.name}.{' '}
          <a href="/" className="underline underline-offset-2 hover:text-zinc-900">
            Back to the home page
          </a>
        </Container>
      </footer>
    </div>
  );
}
