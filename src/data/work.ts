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

// The card clips are each site's intro settling on its hero at iPad size, played once; their
// posters are the last frame. cardVideo is the iPad held upright (820 by 1180), for phones and
// tablets; cardVideoLandscape the same intro on the iPad held sideways (1180 by 820), from lg.
// Mirari's clips were recorded from its repo's feature/square-booking-link branch. MT
// Entertainment's, card and case study alike, were recorded from its main at 02dd593 (the
// Viewfinder hero, finished): the case-study chapters on 2026-12-13, and the hero at all four
// sizes (laptop, iPad upright and sideways, phone) on 2026-12-14 as one take repeated: the
// lights come on, the strip glides once, and the clip ends with that photo settled in the focus
// brackets. The strip lands a card or two further back on the narrower screens, so those takes
// move it on in the dark first; every size shows the same photos and ends on the same one.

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

/**
 * The opening of a clip that plays once (WorkVideo.intro): public/work/<slug>/<name>-intro.jpg, a
 * lit frame of the clip, and where playback starts. Mirari's intro draws its car out of a black
 * screen, so its still is the car once drawn (2.7 s in) and it plays from the start, the drawing
 * kept. MT Entertainment's opens on 0.45 s of black before the studio lights flicker on, so it
 * starts on the first lit frame and that frame is its still.
 */
const intro = (slug: string, name: string, start?: number) => ({
  poster: `/work/${slug}/${name}-intro.jpg`,
  ...(start ? { start } : {}),
});

const MIRARI = 'mirari-auto-detailing';
const MT = 'mt-entertainment';
/** MT Entertainment's intro clips: the first lit frame, in every cut. */
const MT_LIGHTS_ON = 0.45;

export const seedProjects: WorkProject[] = [
  {
    slug: MIRARI,
    title: 'Mirari Auto Detailing',
    description:
      'A night-dark site for a premium mobile detailer, with three clear packages and booking in under a minute.',
    video: {
      ...clip(MIRARI, 'card', 'fc6a3cd6682141826314f93ef8725ac5253df960', 'e089fe4c9449036e45fd96ecd3e27a58c1346384'),
      intro: intro(MIRARI, 'card-desktop'),
      portraitIntro: intro(MIRARI, 'card-phone'),
    },
    cardVideo: {
      src: sanityFile('62de213513d4eb30e6d6444a7e65c6235df063f9'),
      poster: `/work/${MIRARI}/card-tablet.jpg`,
      intro: intro(MIRARI, 'card-tablet'),
    },
    cardVideoLandscape: {
      src: sanityFile('6208684b346d00509f49f6664c9674ad22a4bca4'),
      poster: `/work/${MIRARI}/card-tablet-landscape.jpg`,
      intro: intro(MIRARI, 'card-tablet-landscape'),
    },
    // The site's own wordmark, tagline and button sit centred in its hero, behind the title.
    heroFloor: 'solid',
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
    video: {
      ...clip(MT, 'card', '1d8bc63176596c578b5e9c5bd77354bf55ce705c', 'ca68718622debcf3cc3becaea817db7f80840344'),
      intro: intro(MT, 'card-desktop', MT_LIGHTS_ON),
      portraitIntro: intro(MT, 'card-phone', MT_LIGHTS_ON),
    },
    cardVideo: {
      src: sanityFile('d17f5e75bf827efca1a44e4d1cf26e8e9207fdc8'),
      poster: `/work/${MT}/card-tablet.jpg`,
      intro: intro(MT, 'card-tablet', MT_LIGHTS_ON),
    },
    cardVideoLandscape: {
      src: sanityFile('bcfb6d38f592a6d1254b03652e92bd1f471cd2c0'),
      poster: `/work/${MT}/card-tablet-landscape.jpg`,
      intro: intro(MT, 'card-tablet-landscape', MT_LIGHTS_ON),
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
      'A studio before a shoot. The site opens in darkness: two studio lights flicker on over a strip of the studio’s photographs, a sweep of light floods the page white, and the strip rolls on through a camera’s viewfinder.',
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
        video: clip(MT, 'reel', '43bd867bdcc3c405e4215d02fdade81cf6a0d705', 'd0101c5addf7e24d70ba039b7e2fd6b72f36c852'),
      },
      {
        title: 'Services, then the studio',
        body: 'Each service tile plays its own footage behind the title. Below them the studio’s story comes into focus word by word, and the page lifts away to reveal one line underneath: Let’s Create.',
        video: clip(MT, 'studio', '96f4757afa4e14d8faa90ef284f201d03fc1d331', '0a735856dee887db6228f9271332d0569dfdef9c'),
      },
      {
        title: 'Films that open up',
        body: 'Each film starts as a small card over its title art and grows to fill the screen as you scroll, playing only while it’s in view.',
        video: clip(MT, 'cinematography', 'cb3d68967a0828e35c724038f8588f4af536b367'),
      },
      {
        title: 'Photography with a proper lightbox',
        body: 'Stills sit in a masonry grid on a laptop and a Photos-style grid on a phone. Opening one loads it at full resolution, and the arrows, the keys or a swipe move through the set.',
        video: clip(MT, 'photography', '0a2e16c79af3ebdcd909b04e618c28ed041a67c5', '052a9b826d3a57432d580e704ab36bf5791b15be'),
      },
    ],
  },
];
