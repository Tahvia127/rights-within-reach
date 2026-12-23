import { usePartner } from '../partners/context'
import { useLanguage } from '../lib/translations'

// In a partner portal, the header shows the partner's name with a small
// "with Rights Within Reach" line instead of the Rights Within Reach wordmark.
export function PartnerBrand({ fallback }: { fallback: JSX.Element }) {
  const partner = usePartner()
  const { t } = useLanguage()
  if (!partner) return fallback
  return (
    <span className="brand-partner">
      <span className="brand-partner-name">{partner.name}</span>
      <span className="brand-partner-sub">{t('partner.with')}</span>
    </span>
  )
}
