import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Home from './pages/Home';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';
import { isPortalHost } from './portal/routes';

const PortalApp = lazy(() => import('./portal/PortalApp'));
// The giveaway is reached from ads, so its pages load on their own rather than with the home page.
const Giveaway = lazy(() => import('./pages/Giveaway'));
const GiveawayTerms = lazy(() => import('./pages/GiveawayTerms'));
// A case study per portfolio project, reached from its card.
const CaseStudy = lazy(() => import('./pages/CaseStudy'));

const portalFallback = (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#050706', color: 'rgba(255,255,255,0.6)', fontFamily: "'Mona Sans', 'Mona Sans Fallback', system-ui, sans-serif",
  }}>Loading…</div>
);

// The marketing pages that load on their own: paper, empty, while the chunk arrives.
const pageFallback = <div className="min-h-screen bg-surface" />;

// On the app subdomain the portal lives at the root, so an old /portal/* link should
// redirect to its root equivalent (e.g. /portal/new → /new, /portal → /).
function StripPortalPrefix() {
  const loc = useLocation();
  const rest = loc.pathname.replace(/^\/portal/, '');
  return <Navigate to={`${rest || '/'}${loc.search}`} replace />;
}

function App() {
  // app.hargravelabs.com: the portal IS the site, mounted at the root.
  if (isPortalHost) {
    return (
      <BrowserRouter>
        <Suspense fallback={portalFallback}>
          <Routes>
            <Route path="/portal/*" element={<StripPortalPrefix />} />
            <Route path="/*" element={<PortalApp />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    );
  }

  // Marketing domain (and localhost): marketing at /, portal under /portal.
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/giveaway" element={<Suspense fallback={pageFallback}><Giveaway /></Suspense>} />
        <Route path="/giveaway/terms" element={<Suspense fallback={pageFallback}><GiveawayTerms /></Suspense>} />
        <Route path="/work/:slug" element={<Suspense fallback={pageFallback}><CaseStudy /></Suspense>} />
        <Route path="/portal/*" element={<Suspense fallback={portalFallback}><PortalApp /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
