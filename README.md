# Rights Within Reach

Free, plain-language legal **information** (never legal advice) for Illinois residents —
in five languages, read aloud, always pointing to a real organization that can help.
Covers **housing & rent, money & debt, home repairs, and public benefits**.

Built for the University of Chicago Tech Showcase. Live: **https://www.rightswithinreach.org**

> Not a law firm and not legal advice. Every answer cites its sources and ends with a
> disclaimer directing users to a lawyer or legal-aid organization.

---

## What it does

- **Guided triage → structured answer.** A short funnel (area → ZIP → subject → question)
  leads to a structured card: plain-language answer, concrete next steps, and a verified
  "who to contact & how", bracketed by disclaimers.
- **Grounded + web-checked.** Retrieval-augmented over ~940 chunks from 130+ tracked
  Illinois legal-aid and statute sources. When corpus coverage is thin, it does a live
  web check restricted to an allow-list of gov / legal-aid domains, and reports a
  **confidence** rating (high / medium / low).
- **Six languages.** English, Spanish, Chinese, Tagalog and Vietnamese across the UI and
  topic pages, plus Polish for the UI and chat (topic pages not yet translated). Each
  language shows a "machine-assisted" notice until a native speaker reviews it, then
  names the reviewer and date (`frontend/src/lib/reviewStatus.ts`).
- **Text line (SMS).** Text the number, pick a language, topic and ZIP, then pick a
  common question (instant, same text as the topic pages) or type your own (answered by
  the same `/ask` pipeline). See `backend/api/sms.py`. Off until the Twilio env vars are set.
- **Partner portals.** An agency's branded version of the site at `/p/<slug>/`, set up
  with one config entry (`frontend/src/partners/`).
- **Read aloud, per section.** Browser text-to-speech in the selected language, with
  speed and voice controls.
- **Safety guardrails.** Out-of-scope questions (immigration, criminal, family law,
  danger) are declined politely and routed to the right referral org — never guessed.
- **Fresh.** A daily 8 AM CT job re-fetches sources and flags changed legal text for review.
- **Private.** No login; no raw questions or IPs logged by default.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + TypeScript + Vite (Vercel) |
| Backend | FastAPI + Uvicorn (Railway) |
| Retrieval | Chroma + `sentence-transformers` (`all-MiniLM-L6-v2`) |
| LLM | Anthropic Claude (structured tool-use + allow-listed web search) |

## Repo layout

```
backend/     FastAPI app, /ask pipeline, ingestion, retriever, routing, analytics
frontend/    React app (pages, i18n, speech, components)
data/        raw sources (third-party, not MIT: see data/raw/NOTICE.md), Chroma store, eval benchmark, analytics + monitor output
scripts/     eval, source fetch/monitor, daily ingest, usage report, translation export
docs/        DEPLOY, TODO, DEMO script, reviewer packets
```

## Local development

**Backend** (needs Python 3.11+ and an Anthropic API key):

```bash
pip install -r requirements.txt
echo "ANTHROPIC_API_KEY=sk-ant-..." > backend/.env
python -m backend.ingest.load_to_chroma        # build the vector store from data/raw
uvicorn backend.main:app --reload              # http://localhost:8000  (/health, /api/ask)
```

**Frontend:**

```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:8000" > .env.local
npm run dev                                     # http://localhost:5173
```

## Common tasks

```bash
python scripts/eval.py                 # run the safety/quality benchmark (21 cases)
python scripts/daily_ingest.py --dry-run   # preview a source refresh (no writes)
python scripts/usage_report.py         # summarize analytics (languages, topics, refusals)
node   scripts/export_translations.mjs # regenerate reviewer CSVs from the UI strings
node   scripts/export_sms_faqs.mjs     # rebuild data/sms/faqs.json from the topic pages
python -I scripts/export_sms_review.py # reviewer CSVs: text-line menus, FAQs, glossary
python -I scripts/import_sms_review.py docs/review/textline/tl.csv --reviewer "Name" --date "Jan 8, 2027"
python scripts/sms_simulator.py        # try the text line in your terminal, no Twilio needed
```

## Deployment

See **[docs/DEPLOY.md](docs/DEPLOY.md)** — Railway (backend, bakes Chroma at build) +
Vercel (frontend). Key gotchas: Vercel **Root Directory = `frontend`** (the root
`requirements.txt` is Railway-only), set `ANTHROPIC_API_KEY` + `ALLOWED_ORIGINS` on
Railway, and enable Railway auto-deploy on push for the daily re-ingest to reach prod.

## Legal pages & privacy

The site ships Privacy, Terms, Cookie, Refund, Accessibility, and About pages
(`frontend/src/pages/`), linked from the footer. They describe what the code does
today, so keep them in sync:

- Operator name, location, and contact email live in `frontend/src/lib/siteInfo.ts`.
- If you enable `ANALYTICS_LOG_QUESTIONS`, `QUESTION_GAP_LOG`, or `ANALYTICS_HASH_IP`
  on the backend, or add analytics, ads, or third-party embeds, update the Privacy
  and Cookie pages first (and add a consent banner if anything non-essential is stored).
- Anything the site saves in the browser must be listed in `frontend/src/pages/Cookies.tsx`.
- The policies are templates and have not been reviewed by an attorney.

## Status & roadmap

Pre-launch checklist and remaining work live in **[docs/TODO.md](docs/TODO.md)**. The main
gate before a public launch is **native-speaker review** of the machine-drafted
translations (reviewer packets in `docs/review/`).
