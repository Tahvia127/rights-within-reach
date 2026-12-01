import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SkipLink } from './SkipLink'
import { LanguageStrip } from './LanguageStrip'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import type { IconName } from '../lib/icons'
import { emph } from '../lib/emph'
import { useLanguage } from '../lib/translations'
import { ReadAloud } from './ReadAloud'

export interface FAQ {
  q: string
  a: ReactNode
  source: string
  sourceUrl?: string
}

export interface Program {
  name: string
  amount?: string
  meta: string
  body: ReactNode
  cta: string
  ctaUrl?: string
  meta2?: string
}

export interface Step {
  title: string
  body: string
}

export interface QuickNavItem {
  id: string
  label: string
}

export interface TopicPageProps {
  /** URL slug for breadcrumb back-link */
  parentLabel: string
  eyebrow: string
  title: string
  sub: string
  iconName: IconName
  /** Topic identity color, matching this topic's card on the home directory. */
  accent?: string
  quickNav: QuickNavItem[]
  summary: ReactNode
  faqs: FAQ[]
  programs: Program[]
  steps: Step[]
  /** Featured referral card shown in the "Get help" section */
  referral: ReactNode
}

export function TopicPage(props: TopicPageProps) {
  const { parentLabel, eyebrow, title, sub, quickNav, summary, faqs, programs, steps, referral } = props
  const { t } = useLanguage()

  return (
    <>
      <SkipLink />
      <LanguageStrip />
      <SiteHeader />

      <main id="main">
      <div className="topic-page-hero" data-readable>
        <div className="topic-page-hero-inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">{t('nav.home')}</Link> · {parentLabel}
          </nav>
          <p className="eyebrow">{eyebrow}</p>
          <div className="section-head">
            <h1 className="topic-page-title">{emph(title)}</h1>
            <ReadAloud id="topic-hero" />
          </div>
          <p className="topic-page-sub">{sub}</p>
        </div>
      </div>

      <nav className="quick-nav" aria-label="Sections on this page">
        <div className="quick-nav-inner">
          {quickNav.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </div>
      </nav>

      <div className="topic-content">
        <div className="topic-content-inner">

          <section className="tc-section" id="summary" aria-labelledby="summary-h" data-readable>
            <p className="tc-eyebrow">{t('topic.summaryEyebrow')}</p>
            <div className="section-head">
              <h2 id="summary-h" >{emph(t('topic.summaryTitle'))}</h2>
              <ReadAloud id="sec-summary" />
            </div>
            <p>{summary}</p>
            <div className="callout">
              <p className="callout-label">{t('topic.startHere')}</p>
              <p>{t('topic.startHereBody')}</p>
            </div>
          </section>

          <section className="tc-section" id="questions" aria-labelledby="questions-h" data-readable>
            <p className="tc-eyebrow">{t('topic.faqEyebrow')}</p>
            <div className="section-head">
              <h2 id="questions-h" >{emph(t('topic.faqTitle'))}</h2>
              <ReadAloud id="sec-questions" />
            </div>
            <div className="accordion">
              {faqs.map((faq, i) => (
                <details key={i} className="accordion-item" data-readable open={i === 0}>
                  <summary className="accordion-summary">
                    <h3 className="accordion-title">{faq.q}</h3>
                    <span className="accordion-icon" aria-hidden="true" />
                  </summary>
                  <div className="accordion-body">
                  <p className="faq-a">{faq.a}</p>
                  <div className="faq-foot">
                    <p className="faq-source">
                      <strong>{t('topic.source')}</strong>{' '}
                      {faq.sourceUrl ? (
                        <a href={faq.sourceUrl} className="external" target="_blank" rel="noopener noreferrer">
                          {faq.source}
                        </a>
                      ) : faq.source}
                    </p>
                    <ReadAloud id={`faq-${i}`} />
                  </div>
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section className="tc-section" id="programs" aria-labelledby="programs-h" data-readable>
            <p className="tc-eyebrow">{t('topic.programsEyebrow')}</p>
            <div className="section-head">
              <h2 id="programs-h" >{emph(t('topic.programsTitle'))}</h2>
              <ReadAloud id="sec-programs" />
            </div>
            <div className="program-grid">
              {programs.map((p, i) => (
                <article key={i} className="program-card" data-readable>
                  <div className="program-head">
                    <h3 className="program-name">{p.name}</h3>
                    {p.amount && <span className="program-amount">{p.amount}</span>}
                  </div>
                  <p className="program-meta">{p.meta}</p>
                  <p className="program-body">{p.body}</p>
                  <div className="program-foot">
                    {p.ctaUrl && (
                      <a
                        href={p.ctaUrl}
                        className="btn btn-midnight external"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {p.cta}
                      </a>
                    )}
                    {p.meta2 && <span className="program-meta2">{p.meta2}</span>}
                    <ReadAloud id={`program-${i}`} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="tc-section" id="action" aria-labelledby="action-h" data-readable>
            <p className="tc-eyebrow">{t('topic.actionEyebrow')}</p>
            <div className="section-head">
              <h2 id="action-h" >{emph(t('topic.actionTitle'))}</h2>
              <ReadAloud id="sec-action" />
            </div>
            <p>{t('topic.actionIntro')}</p>
            <ol className="step-list">
              {steps.map((s, i) => (
                <li key={i}>
                  <strong>{s.title}</strong>
                  {s.body}
                </li>
              ))}
            </ol>
          </section>

          <section className="tc-section" id="help" aria-labelledby="help-h" data-readable>
            <p className="tc-eyebrow">{t('topic.helpEyebrow')}</p>
            <div className="section-head">
              <h2 id="help-h" >{emph(t('topic.helpTitle'))}</h2>
              <ReadAloud id="sec-help" />
            </div>
            <p>{t('topic.helpIntro')}</p>

            {referral}

            <div className="help-actions">
              <Link to="/resources" className="btn btn-midnight">{t('topic.seeAll')}</Link>
              <Link to="/chat" className="btn btn-outline">{t('topic.askAnother')}</Link>
            </div>
          </section>

        </div>
      </div>
      </main>

      <SiteFooter />
    </>
  )
}
