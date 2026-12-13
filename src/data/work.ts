import type { WorkProject, WorkVideo } from '../lib/work';

// The case studies as bundled copy. The portfolio reads Sanity first; a project whose video
// hasn't been uploaded there yet uses its entry here (src/lib/work.ts), and so does every
// project when Sanity can't be reached. The clips and posters live in public/work/<slug>/.

/** A clip recorded at both sizes: <name>-desktop.mp4 / .jpg and, with `phone`, <name>-phone.mp4 / .jpg. */
function clip(slug: string, name: string, phone = true): WorkVideo {
  const base = `/work/${slug}/${name}`;
  return {
    src: `${base}-desktop.mp4`,
    poster: `${base}-desktop.jpg`,
    ...(phone ? { portraitSrc: `${base}-phone.mp4`, portraitPoster: `${base}-phone.jpg` } : {}),
  };
}

const MIRARI = 'mirari-auto-detailing';
const MT = 'mt-entertainment';

export const seedProjects: WorkProject[] = [
  {
    slug: MIRARI,
    title: 'Mirari Auto Detailing',
    description:
      'A night-dark site for a premium mobile detailer, with three clear packages and booking in under a minute.',
    video: clip(MIRARI, 'card'),
    brief: [
      'Mirari details cars at the customer’s home: the interior, the exterior or both. They wanted a site that felt as premium as the finish they leave, and that turned a visit into a booking without a phone call.',
      'It had to explain three packages plainly, show real cars they had worked on rather than stock photos, and let the owner change packages, photos, reviews and booking links without us.',
    ],
    facts: [
      {
        label: 'What we built',
        text: 'A marketing site with booking through Square, an enquiry form, and Sanity behind the packages, photos and reviews.',
      },
      { label: 'Built with', text: 'React, GSAP, Framer Motion, Sanity and Cloudflare.' },
      { label: 'Year', text: '2026' },
    ],
    theme: [
      'Detailing is about finish and reflection, so the site is built like a showroom at night: a near-black ground, silver type, and a fog that drifts slowly behind every section so the dark never feels flat.',
      'The motion borrows from the job itself. The intro draws the car’s outline and fills it in before the page opens, and each section heading arrives behind frosted glass that a squeegee blade wipes clear. Photography is kept for the work: the only photos on the site are cars Mirari has detailed.',
    ],
    themeNotes: [
      { label: 'Colour', text: 'Near-black with silver type, and a purple-grey fog drifting behind every section.' },
      { label: 'Type', text: 'Mokoto, a wide technical face, tracked out for headings; Inter for everything you read.' },
      {
        label: 'Motion',
        text: 'The car’s outline draws itself before the page opens, and headings are wiped clean like glass.',
      },
    ],
    chapters: [
      {
        title: 'Three packages, explained plainly',
        body: 'Essentia for the interior, Claritas for the exterior and Ultima for both. Each card opens to list exactly what’s included, the full package is marked as the one most people choose, and every Book button goes straight to that package’s booking page.',
        video: clip(MIRARI, 'services'),
      },
      {
        title: 'Real cars, not stock photos',
        body: 'Recent Work is a grid of Mirari’s own jobs, managed in Sanity. Hovering a car shows the package it had; clicking opens that job’s full gallery, which you can step through with the arrow keys.',
        video: clip(MIRARI, 'portfolio'),
      },
      {
        title: 'Booked in under a minute',
        body: 'Booking runs on Square Appointments: choose a package, pick a time and it’s confirmed on the spot. Anything that doesn’t fit a package goes through an enquiry form that opens in place, so nobody has to leave the page to ask.',
        video: clip(MIRARI, 'booking'),
      },
    ],
  },
  {
    slug: MT,
    title: 'MT Entertainment',
    description:
      'A cinematic portfolio for a photo and film studio: the studio lights come on, then the work takes over.',
    video: clip(MT, 'card'),
    liveUrl: 'https://mt-entertainment.com/',
    brief: [
      'MT Entertainment shoots photography, videography, cinematography and event media. They asked for a minimal, professional portfolio site: the work first, the studio second.',
      'Their work runs from portraits to dance films, short films and live events, so the site had to carry stills and footage equally well, on a phone as much as a laptop, and let the team add new shoots, films and albums on their own.',
    ],
    facts: [
      {
        label: 'What we built',
        text: 'A portfolio site with a scroll-driven reel, film and photo galleries, event albums, and Sanity behind all of it.',
      },
      { label: 'Built with', text: 'React, GSAP, Lenis, Framer Motion, Sanity and Cloudflare.' },
      { label: 'Year', text: '2026' },
    ],
    theme: [
      'A studio before a shoot. The site opens in darkness: two studio lights flicker on, a sweep of light floods the page white, and the headline is already standing there, lit.',
      'After that it stays out of the way. Dark sections let the footage glow, a fine grain sits over them like film, and Playfair Display italics against light Inter make the headings read like titles in a film’s credits. A warm, muted gold is the only accent, a nod to tungsten light.',
    ],
    themeNotes: [
      { label: 'Colour', text: 'A black stage, a white hero, and muted gold as the only accent.' },
      { label: 'Type', text: 'Playfair Display italics for the words that matter; light Inter for the rest.' },
      { label: 'Motion', text: 'Lights that flicker on, a reel that moves as you scroll, and words that come into focus.' },
    ],
    chapters: [
      {
        title: 'The reel',
        body: 'On a laptop the reel pins in place and the shoots slide past as you scroll, each film playing as it reaches the middle. On a phone it becomes a run of tall cards, one after another.',
        video: clip(MT, 'reel'),
      },
      {
        title: 'Services, then the studio',
        body: 'Each service tile plays its own footage behind the title. Below them the studio’s story comes into focus word by word, and the page lifts away to reveal one line underneath: Let’s Create.',
        video: clip(MT, 'studio'),
      },
      {
        title: 'Films that open up',
        body: 'Each film starts as a small card over its title art and grows to fill the screen as you scroll, playing only while it’s in view.',
        video: clip(MT, 'cinematography', false),
      },
      {
        title: 'Photography with a proper lightbox',
        body: 'Stills sit in a masonry grid on a laptop and a Photos-style grid on a phone. Opening one loads it at full resolution, and the arrows, the keys or a swipe move through the set.',
        video: clip(MT, 'photography'),
      },
    ],
  },
];
