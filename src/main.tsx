import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ShowWhenHydrated } from './components/ShowWhenHydrated'
import { isPortalHost } from './portal/routes'

const container = document.getElementById('root')!

// scripts/prerender.mjs writes each public page's HTML at build time and marks #root
// with the path it rendered. Hydrate that markup only on that path.
if (!isPortalHost && container.dataset.prerendered === window.location.pathname) {
  hydrateRoot(
    container,
    <StrictMode>
      <ShowWhenHydrated container={container}>
        <App />
      </ShowWhenHydrated>
    </StrictMode>,
  )
} else {
  // Cloudflare serves index.html, the prerendered home page, for every other path (the
  // portal, the app subdomain, unknown URLs). Drop its markup and its head tags (each
  // page renders its own with PageHead) and render from scratch.
  container.removeAttribute('data-prerendered')
  container.replaceChildren()
  document.head.querySelectorAll('[data-fallback]').forEach((el) => el.remove())

  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
