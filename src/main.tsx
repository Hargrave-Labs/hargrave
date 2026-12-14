import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startWebAnalytics } from './config/analytics'

startWebAnalytics()

// Every page's code is its own chunk (App.tsx). A tab left open across a deploy still has the old
// page, whose chunks the new deploy no longer has: moving to another page would fail. Load the
// page afresh instead, once per address, so a chunk that keeps failing can't loop.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'hl-reloaded-for'
  if (sessionStorage.getItem(key) === window.location.pathname) return
  sessionStorage.setItem(key, window.location.pathname)
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
