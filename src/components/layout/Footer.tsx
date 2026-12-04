import { siteConfig, navLinks } from '../../config/site';
import { GrainOverlay } from '../ui/GrainOverlay';
import { HLMark } from '../ui/HLMark';
import { CurrentYear } from '../CurrentYear';
import { isSectionLink, scrollToSection } from '../../lib/utils';
import { portalEntryHref } from '../../portal/routes';

export function Footer() {
  return (
    <footer className="relative section-dark mb-2">
      <GrainOverlay />
      <div className="relative z-10 mx-auto max-w-[1600px] px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          <div className="md:col-span-1">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4 tracking-[-0.03em]">
              <HLMark className="h-[0.95em]" />
              {siteConfig.name}
            </h3>
            <p className="text-white/55 text-sm leading-relaxed max-w-xs font-light">
              {siteConfig.description}
            </p>
          </div>

          <div>
            <h4 className="label-style mb-4">Navigation</h4>
            <ul className="space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      if (!isSectionLink(link.href)) return;
                      e.preventDefault();
                      scrollToSection(link.href);
                    }}
                    className="text-sm text-white/55 hover:text-white transition-[color,transform] duration-200 ease-[var(--ease-out)] hover:translate-x-0.5 font-light"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={portalEntryHref()}
                  className="text-sm text-emerald-400/80 hover:text-emerald-300 transition-[color,transform] duration-200 ease-[var(--ease-out)] hover:translate-x-0.5 font-light"
                >
                  Client Login
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="label-style mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-white/55 font-light">
              <li>
                <a href={`mailto:${siteConfig.email}`} className="hover:text-white transition-colors duration-200">
                  {siteConfig.email}
                </a>
              </li>
              <li>
                <a href={`tel:${siteConfig.phoneHref}`} className="hover:text-white transition-colors duration-200">
                  {siteConfig.phone}
                </a>
              </li>
              <li>{siteConfig.locations.perth}</li>
              <li>{siteConfig.locations.melbourne}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/50">
            &copy; <CurrentYear /> {siteConfig.name}. All rights reserved.{' '}
            <a href="/privacy" className="underline underline-offset-2 hover:text-white transition-colors duration-200">
              Privacy
            </a>
          </p>
          <p className="text-xs text-white/50">
            Crafted with precision in Australia.
          </p>
        </div>
      </div>
    </footer>
  );
}
