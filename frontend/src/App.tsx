import { useEffect, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import wordmarkMidnight from './assets/logos/wordmark-midnight.svg'
import wordmarkBone from './assets/logos/wordmark-bone.svg'
import bubbleMidnight from './assets/logos/bubble-midnight.svg'

import Home from './pages/Home'
import PartnerHome from './pages/PartnerHome'
import { usePartner } from './partners/context'
import Chat from './pages/Chat'
import Housing from './pages/Housing'
import Money from './pages/Money'
import Repairs from './pages/Repairs'
import Benefits from './pages/Benefits'
import Resources from './pages/Resources'
import Deadline from './pages/Deadline'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Cookies from './pages/Cookies'
import Refunds from './pages/Refunds'
import Accessibility from './pages/Accessibility'
import About from './pages/About'
import { MovingNav } from './components/MovingNav'

const SITE_NAME = 'Rights Within Reach'
const SITE_URL = 'https://www.rightswithinreach.org'
const DEFAULT_DESCRIPTION =
  'Free, plain-language legal information for Illinois residents on housing, money and debt, home repairs, and public benefits. Answers cite their sources and point you to legal aid. Available in several languages.'

// Title and description for each route (WCAG 2.4.2, and what search engines
// and link previews show).
const PAGE_META: Record<string, { title: string; description: string }> = {
  '/': { title: `${SITE_NAME} | Free legal information for Illinois`, description: DEFAULT_DESCRIPTION },
  '/chat': { title: `Ask a question | ${SITE_NAME}`, description: 'Ask a housing, money, repair, or benefits question in your own words. Get a plain-language answer with its sources and an organization that can help.' },
  '/housing': { title: `Housing and rent | ${SITE_NAME}`, description: 'Illinois tenant rights in plain language: rent increases, security deposits, repairs, heat, and how evictions work, with the laws they come from.' },
  '/money': { title: `Money and debt | ${SITE_NAME}`, description: 'Plain-language information for Illinois residents about unpaid wages, utility shutoffs, debt collectors, and wage garnishment.' },
  '/repairs': { title: `Home repairs | ${SITE_NAME}`, description: 'Illinois and Chicago programs that help homeowners pay for roof, heating, plumbing, and accessibility repairs, and how to apply.' },
  '/benefits': { title: `Public benefits | ${SITE_NAME}`, description: 'How SNAP, Medicaid, All Kids, and energy assistance work in Illinois, who qualifies, and what to do if you are denied.' },
  '/resources': { title: `Find legal help | ${SITE_NAME}`, description: 'Free and low-cost legal aid, government, and nonprofit organizations that serve Illinois residents, with phone numbers and what to bring.' },
  '/deadline': { title: `Deadline helper | ${SITE_NAME}`, description: 'Enter the date something happened and how many days you have, and see the date your deadline falls on. A date calculator, not legal advice.' },
  '/privacy': { title: `Privacy policy | ${SITE_NAME}`, description: 'What Rights Within Reach collects, what it does not, and how your questions are handled.' },
  '/terms': { title: `Terms of use | ${SITE_NAME}`, description: 'The terms for using Rights Within Reach, a free legal information service. Not legal advice.' },
  '/cookies': { title: `Cookie policy | ${SITE_NAME}`, description: 'Rights Within Reach sets no cookies and loads no advertising or analytics. Here is the small amount of browser storage it does use.' },
  '/refunds': { title: `Refund policy | ${SITE_NAME}`, description: 'Rights Within Reach is free to use and never charges for information.' },
  '/accessibility': { title: `Accessibility | ${SITE_NAME}`, description: 'How Rights Within Reach supports screen readers, keyboard use, larger text, read aloud, and translations, and how to report a problem.' },
  '/about': { title: `About and contact | ${SITE_NAME}`, description: 'Who runs Rights Within Reach, how answers are produced, and how to get in touch.' },
}

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

// Updates title and meta tags, scrolls to top on each route change, and moves
// focus to #main so screen-reader users land at the right place.
function RouteEffects() {
  const { pathname } = useLocation()
  // On the first load keep focus at the top of the document so keyboard users
  // start at the skip link and navigation. Only later route changes move focus.
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    const meta = PAGE_META[pathname] ?? { title: SITE_NAME, description: DEFAULT_DESCRIPTION }
    const url = `${SITE_URL}${pathname === '/' ? '/' : pathname}`
    document.title = meta.title
    setMeta('meta[name="description"]', 'content', meta.description)
    setMeta('meta[property="og:title"]', 'content', meta.title)
    setMeta('meta[property="og:description"]', 'content', meta.description)
    setMeta('meta[property="og:url"]', 'content', url)
    setMeta('meta[name="twitter:title"]', 'content', meta.title)
    setMeta('meta[name="twitter:description"]', 'content', meta.description)
    setMeta('link[rel="canonical"]', 'href', url)

    window.scrollTo({ top: 0 })
    // Compare paths rather than counting runs: React StrictMode runs effects
    // twice in development.
    const isFirst = lastPath.current === null || lastPath.current === pathname
    lastPath.current = pathname
    if (isFirst) return
    const main = document.getElementById('main')
    if (main) {
      main.setAttribute('tabindex', '-1')
      main.focus({ preventScroll: true })
    }
  }, [pathname])

  return null
}

// Sets logo SVGs as CSS variables on :root so components can use
// background-image: var(--logo-...). Vite URLs ensure proper asset hashing.
function LogoVarsInjector() {
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--logo-wordmark-midnight', `url("${wordmarkMidnight}")`)
    root.style.setProperty('--logo-wordmark-bone', `url("${wordmarkBone}")`)
    root.style.setProperty('--logo-bubble-midnight', `url("${bubbleMidnight}")`)
  }, [])
  return null
}

export default function App() {
  const partner = usePartner()
  return (
    <>
      <LogoVarsInjector />
      <RouteEffects />
      <Routes>
        <Route path="/" element={partner ? <PartnerHome /> : <Home />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/housing" element={<Housing />} />
        <Route path="/money" element={<Money />} />
        <Route path="/repairs" element={<Repairs />} />
        <Route path="/benefits" element={<Benefits />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/deadline" element={<Deadline />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/refunds" element={<Refunds />} />
        <Route path="/accessibility" element={<Accessibility />} />
        <Route path="/about" element={<About />} />
      </Routes>
      <MovingNav />
    </>
  )
}