import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { BigTextProvider } from './components/BigTextProvider'
import { DarkModeProvider } from './components/DarkModeProvider'
import { LanguageProvider } from './lib/translations'
import { SpeechProvider } from './lib/speech'
import { partnerFromPath } from './partners'
import { PartnerProvider } from './partners/PartnerContext'
// Fonts are bundled with the site (no request to Google Fonts or any third party).
import '@fontsource-variable/fraunces/full.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/700.css'
import './styles/global.css'

// Register the service worker for offline/installable support. Production only, // in dev it would cache stale assets and interfere with Vite HMR.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* offline unavailable */ })
  })
}

// Partner portals run the whole site under /p/<slug>/ (see partners/index.ts).
// Setting the router's basename makes every existing link stay inside the portal.
const partner = partnerFromPath(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={partner ? `/p/${partner.slug}` : undefined}>
     <PartnerProvider partner={partner}>
      <LanguageProvider>
        <SpeechProvider>
          <BigTextProvider>
            <DarkModeProvider>
              <App />
            </DarkModeProvider>
          </BigTextProvider>
        </SpeechProvider>
      </LanguageProvider>
     </PartnerProvider>
    </BrowserRouter>
  </StrictMode>,
)
