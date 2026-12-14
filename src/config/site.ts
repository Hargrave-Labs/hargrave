export interface NavLink {
  label: string;
  href: string;
}

export const siteConfig = {
  name: 'Hargrave Labs',
  tagline: 'AI Automation & Digital Excellence',
  description:
    'Premium AI automation solutions and bespoke website design for businesses that demand excellence.',
  email: 'hargravelabs@gmail.com',
  phone: '+61 469 726 872',
  phoneHref: '+61469726872',
};

export const navLinks: NavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Contact', href: '#contact' },
];

/** The giveaway's own nav: its sections, in page order. The agency's links stay in its footer. */
export const giveawayNavLinks: NavLink[] = [
  { label: 'Prize', href: '#prize' },
  { label: 'How it works', href: '#how' },
  { label: 'Work', href: '#portfolio' },
  { label: 'Questions', href: '#questions' },
];
