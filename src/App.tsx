import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { isPortalHost } from './portal/routes';

// Every page loads on its own, so a page carries only its own code: the privacy policy and the
// not-found page don't download the home page's sections, nor start GSAP's ScrollTrigger (which
// keeps a requestAnimationFrame loop running once registered). The build starts each page's
// chunk alongside the app's own script (vite.config.ts, routePreload), so this costs no extra
// round trip.
const Home = lazy(() => import('./pages/Home'));
const Privacy = lazy(() => import('./pages/Privacy'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PortalApp = lazy(() => import('./portal/PortalApp'));
// The giveaway is reached from ads, so its pages load on their own rather than with the home page.
const Giveaway = lazy(() => import('./pages/Giveaway'));
const GiveawayTerms = lazy(() => import('./pages/GiveawayTerms'));
// A case study per portfolio project, reached from its card.
const CaseStudy = lazy(() => import('./pages/CaseStudy'));

const portalFallback = (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#050706', color: 'rgba(255,255,255,0.6)', fontFamily: "Archivo, 'Archivo Fallback', system-ui, sans-serif",
  }}>Loading…</div>
);

// The marketing pages while their chunk arrives: paper, empty, as the page is before the app
// starts, so nothing shifts when the page replaces it.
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
        <Route path="/" element={<Suspense fallback={pageFallback}><Home /></Suspense>} />
        <Route path="/privacy" element={<Suspense fallback={pageFallback}><Privacy /></Suspense>} />
        <Route path="/giveaway" element={<Suspense fallback={pageFallback}><Giveaway /></Suspense>} />
        <Route path="/giveaway/terms" element={<Suspense fallback={pageFallback}><GiveawayTerms /></Suspense>} />
        <Route path="/work/:slug" element={<Suspense fallback={pageFallback}><CaseStudy /></Suspense>} />
        <Route path="/portal/*" element={<Suspense fallback={portalFallback}><PortalApp /></Suspense>} />
        <Route path="*" element={<Suspense fallback={pageFallback}><NotFound /></Suspense>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
