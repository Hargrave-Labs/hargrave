import type { MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { navLinks, siteConfig } from '../../config/site';
import { cn, focusRing, isPlainClick, scrollInPlace, sectionHref } from '../../lib/utils';
import { portalEntryHref } from '../../portal/routes';
import { Container } from '../ui/Container';
import { HLMark } from '../ui/HLMark';
import { Eyebrow } from '../ui/Typography';

const link = cn(
  'inline-flex min-h-11 items-center rounded-sm font-light',
  'transition-[color,translate] duration-200 ease-[var(--ease-out)] hover:translate-x-0.5',
  focusRing
);

/** The wordmark goes home; on the home page it scrolls back to the top instead of reloading. */
function onWordmarkClick(e: MouseEvent<HTMLAnchorElement>) {
  if (!isPlainClick(e) || window.location.pathname !== '/') return;
  e.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}

/**
 * The one footer, on every page: flat on paper, split by hairline rules. The wordmark and
 * description, the section links and Client Login, how to reach us, then the copyright
 * line with Privacy. Section links go to "#about" on the home page and "/#about" elsewhere.
 */
export function Footer({ className }: { className?: string }) {
  const { pathname } = useLocation();

  return (
    <footer className={cn('mx-4 mt-2 border-t border-zinc-200', className)}>
      <Container>
        <div className="grid grid-cols-1 gap-12 pt-14 pb-12 md:grid-cols-3 lg:gap-16 lg:pt-20 lg:pb-16">
          <div>
            <a
              href="/"
              onClick={onWordmarkClick}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-sm text-lg font-semibold tracking-[-0.03em] text-ink',
                focusRing
              )}
            >
              <HLMark className="h-[0.95em]" />
              {siteConfig.name}
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed font-light text-zinc-600">{siteConfig.description}</p>
          </div>

          <nav aria-labelledby="footer-nav-heading">
            <Eyebrow as="h2" id="footer-nav-heading" className="mb-2 flex min-h-11 items-center">
              Navigation
            </Eyebrow>
            <ul className="grid grid-cols-2 gap-x-6 text-sm">
              {navLinks.map((item) => {
                const href = sectionHref(item.href, pathname);
                return (
                  <li key={item.href}>
                    <a
                      href={href}
                      onClick={(e) => scrollInPlace(e, href)}
                      className={cn(link, 'text-zinc-600 hover:text-zinc-900')}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
              <li>
                <a href={portalEntryHref()} className={cn(link, 'font-normal text-emerald-700 hover:text-emerald-800')}>
                  Client Login
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <Eyebrow as="h2" className="mb-2 flex min-h-11 items-center">
              Contact
            </Eyebrow>
            <address className="not-italic">
              <ul className="text-sm">
                <li>
                  <a href={`mailto:${siteConfig.email}`} className={cn(link, 'text-zinc-600 hover:text-zinc-900')}>
                    {siteConfig.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${siteConfig.phoneHref}`}
                    className={cn(link, 'text-zinc-600 tabular-nums hover:text-zinc-900')}
                  >
                    {siteConfig.phone}
                  </a>
                </li>
              </ul>
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-x-6 gap-y-1 border-t border-zinc-200 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.{' '}
            <a
              href="/privacy"
              className={cn(
                'inline-flex min-h-11 items-center rounded-sm text-zinc-600 underline decoration-zinc-900/30 underline-offset-[3px] hover:text-zinc-900 hover:decoration-zinc-900',
                focusRing
              )}
            >
              Privacy
            </a>
          </p>
          <p>Crafted with precision in Australia.</p>
        </div>
      </Container>
    </footer>
  );
}
