// Build data/sms/faqs.json from the FAQ sections of the four topic pages.
// The text line reuses the exact FAQ text from the website, so one native-speaker
// review covers both the site and the texts.
//
// Run from the repo root whenever a topic page's FAQs change:
//   node scripts/export_sms_faqs.mjs
//
// Review status (status, reviewer, reviewed_on) already in faqs.json is kept for
// any row whose text has not changed. A row whose text changed goes back to draft.

import fs from 'fs'
import path from 'path'

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'data/sms/faqs.json')
const PAGES = {
  housing: { file: 'Housing.tsx', link: 'rightswithinreach.org/housing' },
  money: { file: 'Money.tsx', link: 'rightswithinreach.org/money' },
  repairs: { file: 'Repairs.tsx', link: 'rightswithinreach.org/repairs' },
  benefits: { file: 'Benefits.tsx', link: 'rightswithinreach.org/benefits' },
}

// Same string-aware brace scan as export_translations.mjs: isolate the CONTENT
// object literal, which is plain data once separated from the TSX around it.
function extractContent(src) {
  const mi = src.indexOf('const CONTENT')
  const start = src.indexOf('{', src.indexOf('=', mi))
  let depth = 0, inStr = false, q = '', esc = false, end = start
  for (let i = start; i < src.length; i++) {
    const c = src[i]
    if (inStr) {
      if (esc) esc = false
      else if (c === '\\') esc = true
      else if (c === q) inStr = false
      continue
    }
    if (c === "'" || c === '"' || c === '`') { inStr = true; q = c; continue }
    if (c === '{') depth++
    else if (c === '}' && --depth === 0) { end = i + 1; break }
  }
  // eslint-disable-next-line no-eval
  return eval('(' + src.slice(start, end) + ')')
}

const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : []
const prevById = new Map(previous.map((r) => [`${r.id}|${r.lang}`, r]))

const rows = []
for (const [subject, { file, link }] of Object.entries(PAGES)) {
  const src = fs.readFileSync(path.join(ROOT, 'frontend/src/pages', file), 'utf8')
  const content = extractContent(src)
  const enFaqs = content.en.faqs
  for (const [lang, block] of Object.entries(content)) {
    (block.faqs || []).forEach((faq, i) => {
      const id = `${subject}-${i + 1}`
      const row = {
        id, subject, lang,
        q: faq.q,
        a: faq.a,
        source: enFaqs[i]?.source || faq.source || '',
        link: `${link}#questions`,
        status: lang === 'en' ? 'verified' : 'draft',
        reviewer: '',
        reviewed_on: '',
      }
      const old = prevById.get(`${id}|${lang}`)
      if (old && old.q === row.q && old.a === row.a) {
        row.status = old.status; row.reviewer = old.reviewer; row.reviewed_on = old.reviewed_on
      }
      rows.push(row)
    })
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(rows, null, 2) + '\n')
const byLang = rows.reduce((m, r) => ((m[r.lang] = (m[r.lang] || 0) + 1), m), {})
console.log(`wrote ${rows.length} rows to ${path.relative(ROOT, OUT)}`, byLang)
