import { useLanguage } from '../lib/translations'
import { siteReview } from '../lib/reviewStatus'

// Shown under the header for non-English languages. Says "machine-assisted"
// until a native speaker has reviewed that language (lib/reviewStatus.ts), then
// names the reviewer and date. `aiAnswers` keeps a short machine-assisted note
// on the chat page, since AI answers are not reviewed one by one.
export function TranslationNotice({ aiAnswers = false }: { aiAnswers?: boolean }) {
  const { language, t } = useLanguage()
  if (language === 'en') return null
  const review = siteReview(language)
  if (review?.status !== 'verified') {
    return <p className="mt-notice" role="note">{t('mt.notice')}</p>
  }
  const reviewed = t('mt.reviewed')
    .replace('{reviewer}', review.reviewer || '')
    .replace('{date}', review.date || '')
  return (
    <p className="mt-notice" role="note">
      {reviewed}
      {aiAnswers && <> {t('mt.aiNote')}</>}
    </p>
  )
}
