import { SITE_URL } from '../config/site';

interface PageHeadProps {
  title: string;
  description: string;
  /** The route's path, e.g. '/contact'. The canonical URL is SITE_URL plus this. */
  path: string;
}

// A page's own head tags. React 19 hoists them into <head>; main.tsx removes the
// copies in index.html first so they don't double up.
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
