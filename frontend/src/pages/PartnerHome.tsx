import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SkipLink } from '../components/SkipLink'
import { LanguageStrip } from '../components/LanguageStrip'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { FindHelpNearMe } from '../components/FindHelpNearMe'
import { useLanguage } from '../lib/translations'
import { SITE } from '../lib/siteInfo'
import { usePartner } from '../partners/context'

const TINTS = ['fill-navy', 'fill-paper', 'fill-paper', 'fill-burgundy']

// Home page of a partner portal (/p/<slug>/). Same building blocks as the main
// home page, limited to the partner's topics, with the partner's name.
export default function PartnerHome() {
  const { t, language } = useLanguage()
  const partner = usePartner()!
  const tagline = partner.tagline[language] ?? partner.tagline.en
  useEffect(() => { document.title = `${partner.name} | Rights Within Reach` }, [partner.name])

  return (
    <>
      <SkipLink />
      <LanguageStrip />
      <SiteHeader />
      <main id="main">
        <section className="hero" aria-labelledby="partner-title" data-readable>
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">{t('partner.eyebrow')}</p>
              <h1 id="partner-title" className="hero-title">{partner.name}</h1>
              <p className="hero-sub">{tagline}</p>
              <div className="hero-buttons">
                <Link to="/chat" className="btn btn-burgundy">{t('nav.askQuestion')}</Link>
                <Link to="/resources" className="btn btn-outline">{t('nav.resources')}</Link>
              </div>
              {SITE.smsNumber && partner.smsKeyword && (
                <p className="partner-textline">
                  {t('partner.textLine')
                    .replace('{keyword}', partner.smsKeyword)
                    .replace('{number}', SITE.smsNumber)}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="section section-paper" id="topics" aria-labelledby="partner-topics" data-readable>
          <div className="section-inner split">
            <div className="split-head">
              <p className="eyebrow">{t('home.topics.eyebrow')}</p>
              <h2 id="partner-topics" className="section-title">{t('partner.topicsTitle')}</h2>
            </div>
            <ul className="topic-tiles">
              {partner.subjects.map((s, i) => (
                <li key={s}>
                  <Link to={`/${s}`} className={`topic-tile ${TINTS[i % TINTS.length]}`}>
                    <span className="topic-tile-title">{t(`home.topic.${s}.title`)}</span>
                    <span className="topic-tile-desc">{t(`home.topic.${s}.desc`)}</span>
                    <span className="topic-tile-go" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FindHelpNearMe />

        <section className="section" aria-labelledby="partner-about">
          <div className="section-inner">
            <h2 id="partner-about" className="section-title">{t('partner.aboutTitle')}</h2>
            <p className="section-sub">{t('partner.about').replace('{partner}', partner.name)}</p>
            <p><a href={SITE.url}>{t('partner.mainSite')}</a></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
