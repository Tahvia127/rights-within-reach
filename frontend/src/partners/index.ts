// Partner portals: an agency's own branded version of Rights Within Reach.
//
// A portal lives at /p/<slug>/ and runs the whole site under that prefix, so
// every page, link and the chat work inside it, with the partner's name, colors
// and topics. Adding a partner = adding one entry here (and, for the text line,
// one entry in PARTNERS in backend/api/sms_content.py). See partners/README.md.
//
// The demo partner is made up. Do not use a real agency's name or logo without
// written permission.

import type { Language } from '../lib/translations'

export type Subject = 'housing' | 'money' | 'repairs' | 'benefits'

export interface Partner {
  slug: string
  name: string
  /** One line under the name, per language. English is required. */
  tagline: Partial<Record<Language, string>> & { en: string }
  subjects: Subject[]
  /** Must keep 4.5:1 contrast with the site's light text (#F6F1E9 / #FFFDF9). */
  colors: { chrome: string; chromeRaised: string; accent: string; accentHover: string }
  /** Keyword people text to the SMS line to get this partner's version. */
  smsKeyword?: string
  contactEmail?: string
}

export const PARTNERS: Record<string, Partner> = {
  'chicago-tenant-help': {
    slug: 'chicago-tenant-help',
    name: 'Chicago Tenant Help Desk',
    tagline: {
      en: 'Free information about your rights as a renter in Chicago.',
      es: 'Información gratuita sobre tus derechos como inquilino en Chicago.',
      zh: '关于芝加哥租客权利的免费信息。',
      tl: 'Libreng impormasyon tungkol sa iyong mga karapatan bilang umuupa sa Chicago.',
      vi: 'Thông tin miễn phí về quyền của bạn khi thuê nhà ở Chicago.',
      pl: 'Bezpłatne informacje o prawach najemców w Chicago.',
    },
    subjects: ['housing', 'repairs'],
    colors: { chrome: '#1F4A52', chromeRaised: '#2B5F69', accent: '#8A4500', accentHover: '#6F3700' },
    smsKeyword: 'TENANT',
    contactEmail: 'demo@example.org',
  },
}

/** The partner whose portal this address is in, if any: /p/<slug>/... */
export function partnerFromPath(pathname: string): Partner | undefined {
  const m = pathname.match(/^\/p\/([a-z0-9-]+)(\/|$)/)
  return m ? PARTNERS[m[1]] : undefined
}
