"""
Export everything a native-speaker reviewer needs for one language into one CSV:
the text-line menus, the topic-page FAQs (which the text line reuses), and the
legal-term glossary that every AI answer in that language must follow.

    python -I scripts/export_sms_review.py            # all languages
    python -I scripts/export_sms_review.py --lang tl  # one language

Writes docs/review/textline/<lang>.csv with columns:
    kind | key | English | <language> | OK or FIX | correction | notes

Reviewers fill in the last three columns. Bring the file back in with
scripts/import_sms_review.py. Website UI strings have their own export
(node scripts/export_translations.mjs).
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from backend.api.glossary import GLOSSARIES  # noqa: E402

NAMES = {"es": "Spanish", "zh": "Chinese (Simplified)", "tl": "Tagalog",
         "vi": "Vietnamese", "pl": "Polish"}
OUT_DIR = os.path.join(ROOT, "docs", "review", "textline")


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


def glossary_terms() -> list[str]:
    """Every English term any language pins, so each language covers the same set."""
    terms: list[str] = []
    for block in GLOSSARIES.values():
        for en in block:
            if en not in terms:
                terms.append(en)
    return terms


def rows_for(lang: str) -> list[list[str]]:
    menus = load("data/sms/menus.json")
    faqs = load("data/sms/faqs.json")
    rows: list[list[str]] = []
    for key, en in menus["en"].items():
        if not en:
            continue
        rows.append(["menu", key, en, menus.get(lang, {}).get(key, ""), "", "", ""])
    en_faqs = {r["id"]: r for r in faqs if r["lang"] == "en"}
    mine = {r["id"]: r for r in faqs if r["lang"] == lang}
    for fid, en in en_faqs.items():
        tr = mine.get(fid)
        if tr is None:
            continue   # no topic-page translation in this language yet
        rows.append(["faq", f"{fid}.q", en["q"], tr["q"], "", "", ""])
        rows.append(["faq", f"{fid}.a", en["a"], tr["a"], "", "", f"Source: {en['source']}"])
    for term in glossary_terms():
        rows.append(["glossary", term, term, GLOSSARIES.get(lang, {}).get(term, ""), "", "",
                     "" if GLOSSARIES.get(lang, {}).get(term) else "Please supply a translation"])
    return rows


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=sorted(NAMES))
    args = ap.parse_args()
    os.makedirs(OUT_DIR, exist_ok=True)
    for lang in [args.lang] if args.lang else NAMES:
        path = os.path.join(OUT_DIR, f"{lang}.csv")
        rows = rows_for(lang)
        with open(path, "w", encoding="utf-8-sig", newline="") as f:   # BOM so Excel shows accents
            w = csv.writer(f)
            w.writerow(["kind", "key", "English", NAMES[lang], "OK or FIX", "correction", "notes"])
            w.writerows(rows)
        print(f"wrote {len(rows)} rows to {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    main()
