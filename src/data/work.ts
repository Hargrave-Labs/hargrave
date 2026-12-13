import type { WorkProject, WorkVideo } from '../lib/work';

// The case studies as bundled copy. The portfolio reads Sanity first; a project whose video
// hasn't been uploaded there yet uses its entry here (src/lib/work.ts), and so does every
// project when Sanity can't be reached.
//
// The clips are Sanity file assets all the same: Sanity's CDN serves them, byte ranges
// included, which Safari needs before it will play a video. The posters are static files in
// public/work/<slug>/, which Cloudflare serves free and without a cap.

/** A Sanity file asset's address, from the hash in its id (file-<hash>-mp4). */
const sanityFile = (hash: string) => `https://cdn.sanity.io/files/ub47w8yp/production/${hash}.mp4`;

// The card clips (cardVideo) are each site's intro settling on its hero at iPad size, 820 by
// 1180, played once; their posters are the last frame. Mirari was recorded from its repo's
// feature/square-booking-link branch, MT Entertainment from main at 9bca0db (the Viewfinder
// hero), both on 2026-12-13.

/**
 * A clip and its poster: the laptop cut, plus the phone cut when there is one. Posters are
 * public/work/<slug>/<name>-desktop.jpg and <name>-phone.jpg.
 */
function clip(slug: string, name: string, desktop: string, phone?: string): WorkVideo {
  const poster = `/work/${slug}/${name}`;
  return {
    src: sanityFile(desktop),
    poster: `${poster}-desktop.jpg`,
    ...(phone ? { portraitSrc: sanityFile(phone), portraitPoster: `${poster}-phone.jpg` } : {}),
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
    video: clip(MIRARI, 'card', 'fc6a3cd6682141826314f93ef8725ac5253df960', 'e089fe4c9449036e45fd96ecd3e27a58c1346384'),
    cardVideo: {
      src: sanityFile('62de213513d4eb30e6d6444a7e65c6235df063f9'),
      poster: `/work/${MIRARI}/card-tablet.jpg`,
    },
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
        video: clip(MIRARI, 'services', 'ccdb4579a1cb41c6deb3dadc54758f24ab10f4a3', '0be8b889f8d8ef3140d452d19a5461bd9f925394'),
      },
      {
        title: 'Real cars, not stock photos',
        body: 'Recent Work is a grid of Mirari’s own jobs, managed in Sanity. Hovering a car shows the package it had; clicking opens that job’s full gallery, which you can step through with the arrow keys.',
        video: clip(MIRARI, 'portfolio', 'f94ba4d61208aff379909b04e6c6037137cd5e29', '41f374d3ffafe03a402f0099a619eb32a6ddcff2'),
      },
      {
        title: 'Booked in under a minute',
        body: 'Booking runs on Square Appointments: choose a package, pick a time and it’s confirmed on the spot. Anything that doesn’t fit a package goes through an enquiry form that opens in place, so nobody has to leave the page to ask.',
        video: clip(MIRARI, 'booking', 'f58333413923d421923b6aef9c646f7a1bcbf016', 'e9753ac486013e677359c978087e8f167d079c7b'),
      },
    ],
  },
  {
    slug: MT,
    title: 'MT Entertainment',
    description:
      'A cinematic portfolio for a photo and film studio: the studio lights come on, then the work takes over.',
    video: clip(MT, 'card', 'f213afbc50473af7e702723ffe2ffef415236189', '698173a9f9abc114728b80ab251478b2cb0e0cc6'),
    cardVideo: {
      src: sanityFile('feb02769db85e85054fdb259586e7edcfd06eb6d'),
      poster: `/work/${MT}/card-tablet.jpg`,
    },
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
        video: clip(MT, 'reel', 'c1032ccff2dbe2cb09e2046ef8866c633ae8a5cb', '03eaf8188b8bd8265ab7e9816ad8cfdd457ca1e9'),
      },
      {
        title: 'Services, then the studio',
        body: 'Each service tile plays its own footage behind the title. Below them the studio’s story comes into focus word by word, and the page lifts away to reveal one line underneath: Let’s Create.',
        video: clip(MT, 'studio', '5a74ee8fa39c95e84c3e249a54fdc37ef6043264', '0fada7ab11b98f3b2ba512d4d958293d17639c49'),
      },
      {
        title: 'Films that open up',
        body: 'Each film starts as a small card over its title art and grows to fill the screen as you scroll, playing only while it’s in view.',
        video: clip(MT, 'cinematography', '550208826847ea9a5c32f4d54a9af4883721d514'),
      },
      {
        title: 'Photography with a proper lightbox',
        body: 'Stills sit in a masonry grid on a laptop and a Photos-style grid on a phone. Opening one loads it at full resolution, and the arrows, the keys or a swipe move through the set.',
        video: clip(MT, 'photography', 'f5508782a408d56d1e5abc4636c52f6e6c48f08c', '8df2a0c1bbab7ab0c360118762d7a61b672051f2'),
      },
    ],
  },
];
