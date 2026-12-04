import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// index.html carries the home page's head tags for crawlers and link previews that
// don't run JavaScript. Each page renders its own (PageHead), so drop these first.
document.head.querySelectorAll('[data-fallback]').forEach((el) => el.remove())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
