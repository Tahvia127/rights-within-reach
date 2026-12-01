import { Link } from 'react-router-dom'
import type { MouseEvent } from 'react'
import { SkipLink } from '../components/SkipLink'
import { LanguageStrip } from '../components/LanguageStrip'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { FindHelpNearMe } from '../components/FindHelpNearMe'
import { Icon, type IconName } from '../lib/icons'
import { useLanguage } from '../lib/translations'
import { ReadAloud } from '../components/ReadAloud'

const TRUST: { icon: IconName; key: string }[] = [
  { icon: 'book', key: 'home.trust.law' },
  { icon: 'language', key: 'home.trust.lang' },
  { icon: 'check', key: 'home.trust.free' },
  { icon: 'calendar', key: 'home.trust.fresh' },
]

const TOPICS: { to: string; icon: IconName; key: string }[] = [
  { to: '/housing', icon: 'home', key: 'housing' },
  { to: '/money', icon: 'money', key: 'money' },
  { to: '/repairs', icon: 'wrench', key: 'repairs' },
  { to: '/benefits', icon: 'benefits', key: 'benefits' },
]

const ORGS = [
  '211 Metro Chicago',
  'Illinois Legal Aid Online',
  'Eviction Help Illinois',
  'Cook County Legal Aid for Housing & Debt',
  'CARPLS Legal Aid Hotline',
  'Legal Aid Chicago',
]

function scrollToTopics(e: MouseEvent<HTMLAnchorElement>) {
  const el = document.getElementById('topics')
  if (!el) return
  e.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
}

export default function Home() {
  const { t } = useLanguage()

  return (
    <>
      <SkipLink />
      <LanguageStrip />
      <SiteHeader />

      <main id="main">

        {/* Hero: what the site is, plus what you can count on */}
        <section className="hero" aria-labelledby="hero-title" data-readable>
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">{t('home.eyebrow.forIL')}</p>
              <div className="section-head">
                <h1 id="hero-title" className="hero-title">{t('home.hero.title')}</h1>
                <ReadAloud id="home-hero" />
              </div>
              <p className="hero-sub">{t('home.hero.sub')}</p>
              <div className="hero-buttons">
                <Link to="/chat" className="btn btn-burgundy">{t('nav.askQuestion')}</Link>
                <a href="#topics" className="btn btn-outline" onClick={scrollToTopics}>
                  {t('home.hero.browse')}
                </a>
              </div>
            </div>

            <aside className="trust-panel" aria-labelledby="trust-title">
              <p id="trust-title" className="eyebrow">{t('home.trust.eyebrow')}</p>
              <ul className="trust-grid">
                {TRUST.map(({ icon, key }) => (
                  <li key={key} className="trust-item">
                    <span className="trust-icon-wrap" aria-hidden="true"><Icon name={icon} size={24} /></span>
                    <p>{t(key)}</p>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        {/* Topic directory */}
        <section className="section section-cream" id="topics" aria-labelledby="topics-title" data-readable>
          <div className="section-inner">
            <p className="eyebrow">{t('home.topics.eyebrow')}</p>
            <div className="section-head">
              <h2 id="topics-title" className="section-title">{t('home.topics.title')}</h2>
              <ReadAloud id="home-topics" />
            </div>

            <ul className="topic-grid">
              {TOPICS.map(({ to, icon, key }) => (
                <li key={to}>
                  <Link to={to} className="topic-card">
                    <span className="topic-chip" aria-hidden="true"><Icon name={icon} size={24} /></span>
                    <h3 className="topic-title">{t(`home.topic.${key}.title`)}</h3>
                    <p className="topic-desc">{t(`home.topic.${key}.desc`)}</p>
                    <p className="topic-cta" aria-hidden="true">{t('home.topics.readMore')}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="section section-bone" id="how-it-works" aria-labelledby="how-title" data-readable>
          <div className="section-inner">
            <p className="eyebrow">{t('home.how.eyebrow')}</p>
            <div className="section-head">
              <h2 id="how-title" className="section-title">{t('home.how.title')}</h2>
              <ReadAloud id="home-how" />
            </div>
            <p className="section-sub">{t('home.how.sub')}</p>

            <ol className="steps-grid">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="step-card">
                  <span className="step-number" aria-hidden="true">{n}</span>
                  <h3 className="step-title">{t(`home.how.s${n}.title`)}</h3>
                  <p className="step-desc">{t(`home.how.s${n}.desc`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Find help near you */}
        <FindHelpNearMe />

        {/* Real organizations */}
        <section className="section section-cream real-help" aria-labelledby="orgs-title" data-readable>
          <div className="section-inner">
            <p className="eyebrow">{t('home.orgs.eyebrow')}</p>
            <div className="section-head">
              <h2 id="orgs-title" className="section-title">{t('home.orgs.title')}</h2>
              <ReadAloud id="home-orgs" />
            </div>
            <p className="section-sub">{t('home.orgs.sub')}</p>

            <ul className="org-list">
              {ORGS.map((name) => <li key={name} className="org-item">{name}</li>)}
            </ul>
            <Link to="/resources" className="btn btn-midnight">{t('home.orgs.cta')}</Link>
          </div>
        </section>

        {/* Closing band */}
        <section className="section section-close" aria-labelledby="close-title" data-readable>
          <div className="section-inner close-inner">
            <div>
              <div className="section-head">
                <h2 id="close-title" className="section-title">{t('home.close.title')}</h2>
                <ReadAloud id="home-close" />
              </div>
              <p className="close-body">{t('home.close.body')}</p>
            </div>
            <Link to="/chat" className="btn btn-burgundy">{t('nav.askQuestion')}</Link>
          </div>
        </section>

      </main>

      <SiteFooter />
    </>
  )
}
