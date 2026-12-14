import type { SanityPortfolioProject } from './sanity';
import { seedProjects } from '../data/work';

/** The Sanity client and image builder, loaded only when the projects are first asked for. */
type SanityModule = typeof import('./sanity');

/** A looping, muted clip: a landscape cut for wide screens and, when there is one, a portrait cut for phones. */
export interface WorkVideo {
  src: string;
  poster: string;
  portraitSrc?: string;
  portraitPoster?: string;
  /**
   * A still from the site's own static files (`public/work/<slug>/`), shown in place of the clip
   * when it can't be loaded, for example when Sanity stops serving files at its plan's cap. Without
   * one the poster is shown; in the bundled copy the poster is already a static file.
   */
  still?: string;
  portraitStill?: string;
  /** For a clip that plays once: its opening (see ClipIntro), for the landscape cut and the portrait cut. */
  intro?: ClipIntro;
  portraitIntro?: ClipIntro;
}

/**
 * How a clip that plays once opens. A site's intro can start on a dark screen (Mirari's draws its
 * car out of black), which reads as a broken player before it plays: `poster` is a lit frame of
 * the clip's own, a static file of the site's, shown until the clip is moving. `start` (seconds)
 * skips a dark lead-in that holds nothing, so playback opens on that frame; with it, `poster`
 * should be the frame at `start`. The clip's poster (its last frame) stays the still for when it
 * can't play.
 */
export interface ClipIntro {
  poster: string;
  start?: number;
}

/** One stop on the case study's walk through the site: what it does, and the clip that shows it. */
export interface WorkChapter {
  title: string;
  body: string;
  video: WorkVideo;
}

/** A label and its sentence, for the facts under the brief and the notes on the design theme. */
export interface WorkNote {
  label: string;
  text: string;
}

export interface WorkProject {
  slug: string;
  title: string;
  /** One sentence for the portfolio card and the case study's hero. */
  description: string;
  /** The loader settling on the hero, played once: the case study's hero, and the card's clip without `cardVideo`. */
  video: WorkVideo;
  /** The card's clip: the same intro recorded at iPad size held upright (820 by 1180), and its last frame. */
  cardVideo?: WorkVideo;
  /** The card's clip from lg: the same intro on the iPad held sideways (1180 by 820), and its last frame. Only with `cardVideo`. */
  cardVideoLandscape?: WorkVideo;
  /**
   * The case study's hero over its clip. 'solid' takes the night floor under the title to full
   * strength, for a clip whose own headline and buttons land behind the title (Mirari's centred
   * hero): a trace of them shows through the usual floor. Default: the usual floor.
   */
  heroFloor?: 'solid';
  /** The live site, when it is still published. */
  liveUrl?: string;
  /** What the client needed, in paragraphs. */
  brief: string[];
  /** How and why the design theme was chosen, in paragraphs. */
  theme: string[];
  /** The theme's parts: colour, type, motion. */
  themeNotes: WorkNote[];
  /** What we built, what with, and when. */
  facts: WorkNote[];
  chapters: WorkChapter[];
}

/** "MT Entertainment" → "mt-entertainment": the slug an old document without one would have. */
export function slugify(title: string) {
  return title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Paragraphs from a Sanity text field: split on blank lines. */
function paragraphs(text: string | undefined) {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function imageFrom(urlFor: SanityModule['urlFor']) {
  return (source: SanityPortfolioProject['poster'], width: number) =>
    source ? urlFor(source).width(width).auto('format').quality(80).url() : undefined;
}

/** The bundled clip's posters, which are static files, as the stills for a clip that comes from Sanity. */
function stills(seed: WorkVideo | undefined) {
  return { still: seed?.poster, portraitStill: seed?.portraitPoster };
}

/** A project from Sanity, its case study filled in from the bundled copy where the document leaves it empty. */
function fromSanity(
  doc: SanityPortfolioProject,
  slug: string,
  urlFor: SanityModule['urlFor'],
  seed?: WorkProject
): WorkProject | null {
  const image = imageFrom(urlFor);
  const poster = image(doc.poster, 1600) ?? seed?.video.poster;
  if (!doc.video || !poster) return null;
  const cardPoster = image(doc.cardPoster, 1000);
  const cardPosterLandscape = image(doc.cardPosterLandscape, 1600);
  const facts = [
    doc.built && { label: 'What we built', text: doc.built },
    doc.stack && { label: 'Built with', text: doc.stack },
    doc.year && { label: 'Year', text: String(doc.year) },
  ].filter(Boolean) as WorkNote[];
  const chapters = (doc.chapters ?? [])
    .map((c): WorkChapter | null => {
      const chapterPoster = image(c.poster, 1600);
      if (!c.title || !c.video || !chapterPoster) return null;
      return {
        title: c.title,
        body: c.body ?? '',
        video: {
          src: c.video,
          poster: chapterPoster,
          portraitSrc: c.videoPortrait ?? undefined,
          portraitPoster: image(c.posterPortrait, 800),
          ...stills(seed?.chapters.find((s) => s.title === c.title)?.video),
        },
      };
    })
    .filter((c): c is WorkChapter => c !== null);

  return {
    slug,
    title: doc.title,
    description: doc.description,
    liveUrl: doc.websiteUrl || undefined,
    // The floor answers the client site's own layout, not one recording of it. The intros are
    // frames and times of the bundled recordings, so they stay with those.
    heroFloor: seed?.heroFloor,
    video: {
      src: doc.video,
      poster,
      portraitSrc: doc.videoPortrait ?? undefined,
      portraitPoster: image(doc.posterPortrait, 800),
      ...stills(seed?.video),
    },
    cardVideo:
      doc.cardVideo && cardPoster
        ? { src: doc.cardVideo, poster: cardPoster, ...stills(seed?.cardVideo ?? seed?.video) }
        : undefined,
    cardVideoLandscape:
      doc.cardVideo && cardPoster && doc.cardVideoLandscape && cardPosterLandscape
        ? {
            src: doc.cardVideoLandscape,
            poster: cardPosterLandscape,
            ...stills(seed?.cardVideoLandscape ?? seed?.video),
          }
        : undefined,
    brief: doc.brief ? paragraphs(doc.brief) : seed?.brief ?? [],
    theme: doc.theme ? paragraphs(doc.theme) : seed?.theme ?? [],
    themeNotes: doc.themeNotes?.length
      ? doc.themeNotes.filter((n) => n.label && n.text).map((n) => ({ label: n.label!, text: n.text! }))
      : seed?.themeNotes ?? [],
    facts: facts.length ? facts : seed?.facts ?? [],
    chapters: chapters.length ? chapters : seed?.chapters ?? [],
  };
}

/** How long the portfolio waits for Sanity before it uses the bundled copy. It usually answers in well under a second. */
const SANITY_TIMEOUT_MS = 4000;

/**
 * The projects, in Sanity's order. A document with its video uploaded comes from Sanity; one
 * that hasn't been moved over yet (no video) uses the bundled copy with the same slug, so the
 * card and case study work before and after the content is moved. When Sanity can't be reached
 * (an origin outside its CORS list such as a preview deploy, the project over its plan's cap, or
 * no answer within SANITY_TIMEOUT_MS) every project comes from the bundled copy.
 */
async function loadWork(): Promise<WorkProject[]> {
  let docs: SanityPortfolioProject[];
  let sanity: SanityModule;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('Sanity took too long'));
    }, SANITY_TIMEOUT_MS);
  });
  try {
    // The client's chunk counts against the same wait as the request itself.
    const query = import('./sanity').then((module) => {
      sanity = module;
      return module.getPortfolioProjects(controller.signal);
    });
    docs = await Promise.race([query, timeout]);
  } catch {
    return seedProjects;
  } finally {
    clearTimeout(timer);
  }
  if (!docs.length) return seedProjects;
  const projects = docs.map((doc) => {
    const slug = doc.slug || slugify(doc.title);
    const seed = seedProjects.find((s) => s.slug === slug);
    return (doc.video ? fromSanity(doc, slug, sanity.urlFor, seed) : null) ?? seed ?? null;
  });
  return projects.filter((p): p is WorkProject => p !== null);
}

let pending: Promise<WorkProject[]> | null = null;

/** The projects, fetched once per visit and shared by the portfolio and the case study pages. */
export function getWork() {
  pending ??= loadWork();
  return pending;
}
