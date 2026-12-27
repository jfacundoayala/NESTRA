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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Safe>
      <LanguageProvider><VisitProvider><App /></VisitProvider></LanguageProvider>
    </Safe>
  </StrictMode>,
)
