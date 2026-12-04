import { useEffect } from 'react';
import { siteConfig } from '../config/site';
import { Container } from '../components/ui/Container';
import { HLMark } from '../components/ui/HLMark';
import Contact from '../sections/Contact';

// The home page's contact section on its own URL, so pages other than the home
// page (the service pages) have a contact link that doesn't depend on #contact.
export default function ContactPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = `Contact | ${siteConfig.name}`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <header className="mx-4">
        <Container className="pt-10 pb-6">
          <a href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-zinc-900 tracking-[-0.03em]">
            <HLMark className="h-[0.95em]" />
            {siteConfig.name}
          </a>
        </Container>
      </header>

      <main className="flex-1">
        <Contact />
      </main>

      <footer className="mx-4">
        <Container className="py-10 text-xs text-zinc-500">
          &copy; {new Date().getFullYear()} {siteConfig.name}.{' '}
          <a href="/" className="underline underline-offset-2 hover:text-zinc-900">
            Back to the home page
          </a>
        </Container>
      </footer>
    </div>
  );
}
