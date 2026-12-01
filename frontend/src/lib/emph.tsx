import { Fragment, type ReactNode } from 'react'

// Headings can mark one word or phrase for italic emphasis with *asterisks*
// in the translation string ("Know your *rights*."). This renders that as
// <em>; strings without asterisks render unchanged.
export function emph(text: string): ReactNode {
  const parts = text.split(/\*([^*]+)\*/)
  if (parts.length === 1) return text
  return parts.map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))
}

// Plain-text version for places that need a string (titles, speech).
export function plain(text: string): string {
  return text.replace(/\*([^*]+)\*/g, '$1')
}
