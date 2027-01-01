import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { Safe } from './components/Safe'
import { LanguageProvider } from './i18n'
import { VisitProvider } from './visit'
import './styles.css'
import './styles/shell.css'
import './styles/home.css'
import './styles/cut.css'
import './styles/bulk.css'
import './styles/explore.css'
import './styles/inspire.css'
import './styles/projects.css'
import './styles/judge.css'

// A tab opened before a new release asks for files that no longer exist. Load the page again, once.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('nestra-reloaded')) return
  sessionStorage.setItem('nestra-reloaded', '1')
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Safe>
      <LanguageProvider><VisitProvider><App /></VisitProvider></LanguageProvider>
    </Safe>
  </StrictMode>,
)
