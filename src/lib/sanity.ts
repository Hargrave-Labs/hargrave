// Loaded on demand (src/lib/work.ts imports it dynamically), so the Sanity client and the image
// URL builder stay out of the bundle every page loads.
import { createClient } from '@sanity/client';
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';

export const sanityClient = createClient({
  projectId: 'ub47w8yp',
  dataset: 'production',
  useCdn: true,
  apiVersion: '2024-01-01',
  // No retries: the portfolio has its bundled copy to fall back on, so a request that fails (a
  // network block, an ad blocker, an origin outside the CORS list) should fail at once rather than
  // retry five times while the visitor waits.
  maxRetries: 0,
});

const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

/** A portfolio project as the query below returns it: file fields arrive as their CDN URL. */
export interface SanityPortfolioProject {
  _id: string;
  title: string;
  slug?: string;
  description: string;
  /** The live site's address (stored as websiteUrl since the field predates the video card). Optional now. */
  websiteUrl?: string;
  order?: number;
  video?: string;
  videoPortrait?: string;
  poster?: SanityImageSource;
  posterPortrait?: SanityImageSource;
  cardVideo?: string;
  cardPoster?: SanityImageSource;
  cardVideoLandscape?: string;
  cardPosterLandscape?: SanityImageSource;
  brief?: string;
  theme?: string;
  themeNotes?: { label?: string; text?: string }[];
  built?: string;
  stack?: string;
  year?: number;
  chapters?: {
    title?: string;
    body?: string;
    video?: string;
    videoPortrait?: string;
    poster?: SanityImageSource;
    posterPortrait?: SanityImageSource;
  }[];
}

/** The portfolio documents. `signal` lets the caller give up on a request that hangs. */
export async function getPortfolioProjects(signal?: AbortSignal): Promise<SanityPortfolioProject[]> {
  return sanityClient.fetch(
    `*[_type == "portfolioProject"] | order(order asc) {
      _id,
      title,
      "slug": slug.current,
      description,
      websiteUrl,
      order,
      "video": video.asset->url,
      "videoPortrait": videoPortrait.asset->url,
      poster,
      posterPortrait,
      "cardVideo": cardVideo.asset->url,
      cardPoster,
      "cardVideoLandscape": cardVideoLandscape.asset->url,
      cardPosterLandscape,
      brief,
      theme,
      themeNotes[]{ label, text },
      built,
      stack,
      year,
      chapters[]{
        title,
        body,
        "video": video.asset->url,
        "videoPortrait": videoPortrait.asset->url,
        poster,
        posterPortrait
      }
    }`,
    {},
    { signal }
  );
}
