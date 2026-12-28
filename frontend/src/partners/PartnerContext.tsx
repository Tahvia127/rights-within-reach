import { useEffect, ReactNode } from 'react'
import type { Partner } from './index'
import { PartnerContext } from './context'

// Applies the partner's colors by overriding the design-system variables in
// styles/global.css. Light mode gets the full palette (header, headings,
// buttons, links). Dark mode keeps the site's dark palette for text and only
// swaps the button color, so contrast stays safe. Nothing is saved in the
// browser: the partner comes from the address, so the Cookies page needs no change.
export function PartnerProvider({ partner, children }: { partner?: Partner; children: ReactNode }) {
  useEffect(() => {
    if (!partner) return
    const root = document.documentElement
    const c = partner.colors
    const sel = `html[data-partner="${partner.slug}"]`
    const style = document.createElement('style')
    style.dataset.partnerTheme = partner.slug
    style.textContent =
      `${sel}:not(.dark){--color-chrome:${c.chrome};--color-chrome-raised:${c.chromeRaised};` +
      `--color-heading:${c.chrome};--color-accent:${c.accent};--color-accent-text:${c.accent};` +
      `--color-accent-hover:${c.accentHover}}` +
      `${sel}.dark{--color-accent:${c.accent};--color-accent-hover:${c.accentHover}}`
    document.head.appendChild(style)
    root.dataset.partner = partner.slug
    return () => {
      style.remove()
      delete root.dataset.partner
    }
  }, [partner])
  return <PartnerContext.Provider value={partner}>{children}</PartnerContext.Provider>
}
