import { SITE_URL } from '../config/site';

interface PageHeadProps {
  title: string;
  description: string;
  /** The route's path, e.g. '/contact'. The canonical URL is SITE_URL plus this. */
  path: string;
}

// A page's own head tags. React 19 hoists them into <head>. The build's prerender
// writes them into each page's HTML, and React adopts those copies when it hydrates;
// pages rendered from scratch drop index.html's copies first (main.tsx).
export function PageHead({ title, description, path }: PageHeadProps) {
  const url = `${SITE_URL}${path}`;

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE_URL}/apple-touch-icon.png`} />
    </>
  );
}
