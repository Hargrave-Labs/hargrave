import { useEffect } from 'react';
import { siteConfig } from '../config/site';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Action } from '../components/ui/Action';
import { Container } from '../components/ui/Container';
import { TextLink } from '../components/ui/TextLink';
import { Lead, PageHeading } from '../components/ui/Typography';
import { useNoindex } from '../portal/useNoindex';

/**
 * Any path the site doesn't know. Cloudflare serves the app for every path (single-page
 * mode), so without this route an old or mistyped link showed a blank page. Kept out of
 * search results with a noindex tag while it's on screen.
 */
export default function NotFound() {
  useNoindex();

  useEffect(() => {
    const previous = document.title;
    document.title = `Page not found | ${siteConfig.name}`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        <div className="mx-4 pt-36 pb-24 lg:pt-44 lg:pb-32">
          <Container>
            <div className="max-w-[60ch]">
              <PageHeading>We couldn't find that page.</PageHeading>
              <Lead className="mt-6">
                The link may be old, or the address may have a typo. Everything we do is on the home page, and we're
                one call away on{' '}
                <TextLink inline href={`tel:${siteConfig.phoneHref}`} className="whitespace-nowrap">
                  {siteConfig.phone}
                </TextLink>
                .
              </Lead>
              <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
                <Action href="/">Go to the home page</Action>
                <TextLink href="/#contact">Send us a message</TextLink>
              </div>
            </div>
          </Container>
        </div>
      </main>

      <Footer />
    </div>
  );
}
