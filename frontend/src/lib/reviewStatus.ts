// Native-speaker review status for each language's SITE translations (UI text
// and topic pages). Update this by hand when a reviewer finishes a language.
// The text line keeps its own status in data/sms/review_status.json, because
// Vercel builds only the frontend folder.
//
// AI answers in the chat are written fresh for each question and are never
// reviewed one by one, so the chat keeps its machine-assisted note for
// non-English answers even after a language is verified here.

import type { Language } from './translations'

export interface Review {
  status: 'draft' | 'verified'
  reviewer?: string   // name to show, or a description like "a native Tagalog speaker"
  date?: string       // e.g. "January 8, 2027"
}

export const SITE_REVIEW: Partial<Record<Language, Review>> = {
  es: { status: 'draft' },
  zh: { status: 'draft' },
  tl: { status: 'draft' },
  vi: { status: 'draft' },
  pl: { status: 'draft' },
}

export function siteReview(language: Language): Review | undefined {
  return language === 'en' ? undefined : SITE_REVIEW[language]
}
