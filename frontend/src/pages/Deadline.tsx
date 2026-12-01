import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SkipLink } from '../components/SkipLink'
import { LanguageStrip } from '../components/LanguageStrip'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { ReadAloud } from '../components/ReadAloud'
import { useLanguage, Language } from '../lib/translations'

const DATE_LOCALE: Record<Language, string> = {
  en: 'en-US', es: 'es', zh: 'zh-CN', tl: 'fil-PH', vi: 'vi', pl: 'pl',
}

export default function Deadline() {
  const { t, language } = useLanguage()
  const [start, setStart] = useState('')
  const [days, setDays] = useState('')
  const [bizOnly, setBizOnly] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const [invalid, setInvalid] = useState(false)

  const calculate = () => {
    const n = Number(days)
    const d = new Date(`${start}T00:00:00`)
    // Whole numbers from 1 to 3650 (ten years) only.
    if (!Number.isInteger(n) || n < 1 || n > 3650) { setInvalid(true); setResult(null); return }
    setInvalid(false)
    if (!start || isNaN(d.getTime())) { setResult(null); return }
    if (bizOnly) {
      let added = 0
      while (added < n) {
        d.setDate(d.getDate() + 1)
        const wd = d.getDay()
        if (wd !== 0 && wd !== 6) added++
      }
    } else {
      d.setDate(d.getDate() + n)
    }
    setResult(d.toLocaleDateString(DATE_LOCALE[language] || 'en-US',
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))
  }

  return (
    <>
      <SkipLink />
      <LanguageStrip />
      <SiteHeader />

      <main id="main">
      <div className="topic-page-hero" data-readable>
        <div className="topic-page-hero-inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">{t('nav.home')}</Link> · {t('deadline.crumb')}
          </nav>
          <div className="section-head">
            <h1 className="topic-page-title">{t('deadline.title')}</h1>
            <ReadAloud id="deadline" />
          </div>
          <p className="topic-page-sub">{t('deadline.sub')}</p>
        </div>
      </div>

      <div className="section section-cream">
        <div className="section-inner deadline-wrap">
          <div className="program-card">
            <div className="deadline-field">
              <label htmlFor="dl-start">{t('deadline.startDate')}</label>
              <input id="dl-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div className="deadline-field">
              <label htmlFor="dl-days">{t('deadline.days')}</label>
              <input id="dl-days" type="number" min="1" max="3650" step="1" inputMode="numeric" value={days}
                     onChange={(e) => { setDays(e.target.value); setInvalid(false) }} placeholder="30"
                     aria-invalid={invalid} aria-describedby={invalid ? 'dl-days-error' : undefined} />
              {invalid && <p id="dl-days-error" className="field-error" role="alert">{t('deadline.invalidDays')}</p>}
            </div>
            <label className="deadline-check">
              <input type="checkbox" checked={bizOnly} onChange={(e) => setBizOnly(e.target.checked)} />
              <span>{t('deadline.bizOnly')}</span>
            </label>
            <button type="button" className="btn btn-midnight btn-block"
                    onClick={calculate} disabled={!start || !days}>
              {t('deadline.calc')}
            </button>

            {result && (
              <div className="deadline-result" role="status">
                <p className="deadline-result-label">{t('deadline.result')}</p>
                <p className="deadline-result-date serif">{result}</p>
              </div>
            )}
          </div>

          <p className="deadline-disclaimer">{t('deadline.disclaimer')}</p>
        </div>
      </div>
      </main>

      <SiteFooter />
    </>
  )
}
