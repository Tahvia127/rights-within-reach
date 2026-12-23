"""
Bring a reviewer's CSV (from export_sms_review.py) back into the project.

    python -I scripts/import_sms_review.py docs/review/textline/tl.csv \
        --reviewer "Maria Santos" --date "January 8, 2027"
    # add --dry-run to see what would change without writing anything

For every row the reviewer marked OK or FIX:
- menu      -> data/sms/menus.json (FIX rows use the correction)
- faq       -> the topic page in frontend/src/pages/ (FIX rows replace the text),
               and data/sms/faqs.json is marked verified with reviewer and date
- glossary  -> data/glossary/<lang>.json, which every AI answer in that
               language is told to follow

When every row of a kind is reviewed, data/sms/review_status.json is updated
(sms_menus / faqs / glossary). Rows left blank stay as drafts. Use --anonymous
to show "a native <language> speaker" instead of the reviewer's name.

After importing, run:  node scripts/export_sms_faqs.mjs  and  pytest
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = {"housing": "Housing.tsx", "money": "Money.tsx",
         "repairs": "Repairs.tsx", "benefits": "Benefits.tsx"}
NAMES = {"es": "Spanish", "zh": "Chinese", "tl": "Tagalog", "vi": "Vietnamese", "pl": "Polish"}


def path(*p):
    return os.path.join(ROOT, *p)


def read_json(rel):
    with open(path(rel), encoding="utf-8") as f:
        return json.load(f)


def write_json(rel, data):
    os.makedirs(os.path.dirname(path(rel)), exist_ok=True)
    with open(path(rel), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def js(s: str) -> str:
    """How a single-quoted JS string literal spells this text."""
    return s.replace("\\", "\\\\").replace("'", "\\'")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--reviewer", required=True)
    ap.add_argument("--date", required=True, help='e.g. "January 8, 2027"')
    ap.add_argument("--anonymous", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    lang = os.path.splitext(os.path.basename(args.csv))[0]
    if lang not in NAMES:
        sys.exit(f"File name must be <lang>.csv with lang in {sorted(NAMES)}")
    shown = f"a native {NAMES[lang]} speaker" if args.anonymous else args.reviewer

    with open(args.csv, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    tr_col = next(c for c in rows[0] if c not in
                  {"kind", "key", "English", "OK or FIX", "correction", "notes"})

    menus = read_json("data/sms/menus.json")
    faqs = read_json("data/sms/faqs.json")
    gloss_rel = f"data/glossary/{lang}.json"
    glossary = read_json(gloss_rel) if os.path.exists(path(gloss_rel)) else {}
    status = read_json("data/sms/review_status.json")
    pages: dict[str, str] = {}

    done = {"menu": 0, "faq": 0, "glossary": 0}
    total = {"menu": 0, "faq": 0, "glossary": 0}
    changes: list[str] = []

    for r in rows:
        kind, key = r["kind"], r["key"]
        total[kind] += 1
        verdict = (r["OK or FIX"] or "").strip().upper()
        if verdict not in {"OK", "FIX"}:
            continue
        new = (r["correction"] or "").strip() if verdict == "FIX" else (r[tr_col] or "").strip()
        if verdict == "FIX" and not new:
            print(f"  skip {kind} {key}: marked FIX but no correction given")
            continue
        if not new:
            continue
        done[kind] += 1

        if kind == "menu":
            if menus[lang].get(key) != new:
                changes.append(f"menu {key}")
            menus[lang][key] = new

        elif kind == "glossary":
            if glossary.get(key) != new:
                changes.append(f"glossary {key}")
            glossary[key] = new

        elif kind == "faq":
            fid, field = key.rsplit(".", 1)
            row = next(x for x in faqs if x["id"] == fid and x["lang"] == lang)
            old = row[field]
            if new != old:
                page = path("frontend/src/pages", PAGES[row["subject"]])
                src = pages.get(page) or open(page, encoding="utf-8").read()
                needle = f"{field}: '{js(old)}'"
                if src.count(needle) != 1:
                    print(f"  could not find {fid}.{field} in {PAGES[row['subject']]}; fix it by hand")
                    done[kind] -= 1
                    continue
                pages[page] = src.replace(needle, f"{field}: '{js(new)}'")
                row[field] = new
                changes.append(f"faq {key}")
            row["_reviewed_" + field] = True

    # A FAQ is verified once both its question and answer were reviewed.
    for row in faqs:
        if row["lang"] == lang and row.pop("_reviewed_q", False) & row.pop("_reviewed_a", False):
            row.update(status="verified", reviewer=shown, reviewed_on=args.date)
        row.pop("_reviewed_q", None)
        row.pop("_reviewed_a", None)

    entry = status.setdefault(lang, {})
    for kind, label in (("menu", "sms_menus"), ("faq", "faqs"), ("glossary", "glossary")):
        if total[kind] and done[kind] == total[kind]:
            entry[label] = {"status": "verified", "reviewer": shown, "date": args.date}

    print(f"{lang}: reviewed menus {done['menu']}/{total['menu']}, "
          f"faq fields {done['faq']}/{total['faq']}, glossary {done['glossary']}/{total['glossary']}")
    print(f"  {len(changes)} text change(s): " + (", ".join(changes) or "none"))
    if args.dry_run:
        print("  dry run: nothing written")
        return
    write_json("data/sms/menus.json", menus)
    write_json("data/sms/faqs.json", faqs)
    write_json(gloss_rel, glossary)
    write_json("data/sms/review_status.json", status)
    for page, src in pages.items():
        with open(page, "w", encoding="utf-8") as f:
            f.write(src)
    print("  saved. Next: node scripts/export_sms_faqs.mjs && pytest")


if __name__ == "__main__":
    main()
