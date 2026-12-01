import { Link } from 'react-router-dom'
import type { MouseEvent } from 'react'
import { SkipLink } from '../components/SkipLink'
import { LanguageStrip } from '../components/LanguageStrip'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { FindHelpNearMe } from '../components/FindHelpNearMe'
import { useLanguage } from '../lib/translations'
import { ReadAloud } from '../components/ReadAloud'
import { emph } from '../lib/emph'

const TOPICS: { to: string; key: string; tint: string }[] = [
  { to: '/housing', key: 'housing', tint: 'tile-blush' },
  { to: '/money', key: 'money', tint: 'tile-sky' },
  { to: '/repairs', key: 'repairs', tint: 'tile-sage' },
  { to: '/benefits', key: 'benefits', tint: 'tile-butter' },
]

// Language names are shown in their own script, so they need no translation.
const LANGUAGE_NAMES = ['English', 'Español', '中文', 'Tagalog', 'Tiếng Việt', 'Polski']

// Figures come from the project itself: data/rights_sources.csv (130+ tracked
// sources) and the Resources page directory (44 organizations).
const STATS: { value: string; valueKey?: string; key: string }[] = [
  { value: '130+', key: 'home.stats.sources' },
  { value: '44', key: 'home.stats.orgs' },
  { value: '', valueKey: 'home.stats.dailyValue', key: 'home.stats.daily' },
  { value: '', valueKey: 'home.stats.costValue', key: 'home.stats.cost' },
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

        {/* Hero: headline, lead, actions, then the numbers behind the site */}
        <section className="hero" aria-labelledby="hero-title" data-readable>
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">{t('home.eyebrow.forIL')}</p>
              <div className="section-head">
                <h1 id="hero-title" className="hero-title">{emph(t('home.hero.title'))}</h1>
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

            <ul className="stats">
              {STATS.map(({ value, valueKey, key }) => (
                <li key={key} className="stat-item">
                  <p className="stat-value">{valueKey ? t(valueKey) : value}</p>
                  <p className="stat-text">{t(key)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Decorative strip: the four topics and the six languages. Hidden from
            screen readers because it repeats content found elsewhere. */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy} className="marquee-group">
                {[...TOPICS.map(({ key }) => t(`home.topic.${key}.title`)), ...LANGUAGE_NAMES].map((label) => (
                  <span key={label} className="marquee-item">{label}</span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* Topic directory: colored tiles */}
        <section className="section section-paper" id="topics" aria-labelledby="topics-title" data-readable>
          <div className="section-inner split">
            <div className="split-head">
              <p className="eyebrow">{t('home.topics.eyebrow')}</p>
              <div className="section-head">
                <h2 id="topics-title" className="section-title">{emph(t('home.topics.title'))}</h2>
                <ReadAloud id="home-topics" />
              </div>
              <p className="section-sub">{t('home.topics.sub')}</p>
            </div>

            <ul className="topic-tiles">
              {TOPICS.map(({ to, key, tint }) => (
                <li key={to}>
                  <Link to={to} className={`topic-tile ${tint}`}>
                    <span className="topic-tile-title">{t(`home.topic.${key}.title`)}</span>
                    <span className="topic-tile-desc">{t(`home.topic.${key}.desc`)}</span>
                    <span className="topic-tile-go" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works: navy principles band */}
        <section className="section section-midnight" id="how-it-works" aria-labelledby="how-title" data-readable>
          <div className="section-inner split">
            <div className="split-head">
              <p className="eyebrow">{t('home.how.eyebrow')}</p>
              <div className="section-head">
                <h2 id="how-title" className="section-title">{emph(t('home.how.title'))}</h2>
                <ReadAloud id="home-how" dark />
              </div>
              <p className="section-sub">{t('home.how.sub')}</p>
              <Link to="/chat" className="btn btn-bone">{t('home.how.cta')}</Link>
            </div>

            <ol className="principles">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="principle">
                  <span className="principle-num" aria-hidden="true">0{n}</span>
                  <h3 className="principle-title">{t(`home.how.s${n}.title`)}</h3>
                  <p className="principle-desc">{t(`home.how.s${n}.desc`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Find help near you */}
        <FindHelpNearMe />

        {/* Real organizations */}
        <section className="section section-paper real-help" aria-labelledby="orgs-title" data-readable>
          <div className="section-inner split">
            <div className="split-head">
              <p className="eyebrow">{t('home.orgs.eyebrow')}</p>
              <div className="section-head">
                <h2 id="orgs-title" className="section-title">{emph(t('home.orgs.title'))}</h2>
                <ReadAloud id="home-orgs" />
              </div>
              <p className="section-sub">{t('home.orgs.sub')}</p>
              <Link to="/resources" className="btn btn-midnight">{t('home.orgs.cta')}</Link>
            </div>

            <ul className="row-list">
              {ORGS.map((name) => <li key={name} className="row-item">{name}</li>)}
            </ul>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="section section-bone" aria-labelledby="close-title" data-readable>
          <div className="section-inner">
            <div className="close-inner">
              <p className="eyebrow">{t('home.eyebrow.forIL')}</p>
              <div className="section-head">
                <h2 id="close-title" className="section-title">{emph(t('home.close.title'))}</h2>
                <ReadAloud id="home-close" />
              </div>
              <p className="close-body">{t('home.close.body')}</p>
              <Link to="/chat" className="btn btn-burgundy">{t('nav.askQuestion')}</Link>
            </div>
          </div>
        </section>

      </main>

      <SiteFooter />
    </>
  )
}
