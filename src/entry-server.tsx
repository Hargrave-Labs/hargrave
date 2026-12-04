import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { MarketingRoutes } from './App';

// Renders one marketing page to HTML. scripts/prerender.mjs builds this file for Node
// and calls it once per public route at build time; it never ships to the browser.
// The tree matches what main.tsx hydrates, with a StaticRouter for the BrowserRouter.
export async function render(path: string): Promise<string> {
  const errors: unknown[] = [];
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={path}>
        <MarketingRoutes />
      </StaticRouter>
    </StrictMode>,
    {
      onError: (error) => void errors.push(error),
      // Streaming would move big Suspense boundaries (the lazy service wireframes) to
      // the end of the HTML, behind inline scripts. A static file wants them in place.
      progressiveChunkSize: Infinity,
    },
  );
  // React would otherwise leave a failed part for the browser to render, quietly.
  if (errors.length) throw errors[0];
  return new Response(prelude).text();
}
