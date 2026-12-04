interface NavLink {
  label: string;
  href: string;
}

// The production URL, no trailing slash. Canonicals, Open Graph URLs, JSON-LD,
// index.html (via vite.config.ts) and the sitemap script all read it from here.
export const SITE_URL = 'https://hargravelabs.com';

export const siteConfig = {
  name: 'Hargrave Labs',
  tagline: 'AI Automation & Digital Excellence',
  description:
    'Premium AI automation solutions and bespoke website design for businesses that demand excellence.',
  email: 'hargravelabs@gmail.com',
  phone: '+61 469 726 872',
  phoneHref: '+61469726872',
  locations: {
    perth: 'Perth, Western Australia',
    melbourne: 'Melbourne, Victoria',
  },
};

export const navLinks: NavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Contact', href: '#contact' },
];
