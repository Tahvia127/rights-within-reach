"""
sms_content.py
All the fixed text the SMS line sends: menus, prompts, and the numbered answers.
No logic that talks to Twilio or Claude lives here, so wording changes and new
translations never touch sms.py.

- Menus (data/sms/menus.json) are machine-drafted for es/zh/tl/vi/pl and pending native-speaker
  review. Review status per language lives in data/sms/review_status.json.
- Numbered answers come from data/sms/faqs.json, built from the topic pages by
  `node scripts/export_sms_faqs.mjs`, so one review covers the site and the texts.
- Export everything for reviewers with `python scripts/export_sms_review.py`.
"""

from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "sms"
FAQ_PATH = DATA_DIR / "faqs.json"
REVIEW_PATH = DATA_DIR / "review_status.json"

# Digit -> language code, in the order shown in LANGUAGE_MENU.
LANG_BY_DIGIT = {"1": "en", "2": "es", "3": "zh", "4": "tl", "5": "vi", "6": "pl"}

# Digit -> triage subject. Same keys as SUBJECT_TO_TOPIC in services/routing.py.
SUBJECT_BY_DIGIT = {"1": "housing", "2": "money", "3": "repairs", "4": "benefits"}

LANGUAGE_MENU = (
    "Rights Within Reach. Reply with a number:\n"
    "1 English\n2 Español\n3 中文\n4 Tagalog\n5 Tiếng Việt\n6 Polski"
)

# Keywords. Matched after lowercasing and trimming.
RESET_WORDS = {"menu", "menú", "start", "inicio", "hi", "hello", "hola", "restart"}
LANG_WORDS = {"lang", "language", "idioma"}
TOPIC_WORDS = {"topic", "tema"}
HELP_WORDS = {"help", "ayuda", "info"}
# Twilio handles these itself (blocks further messages and sends its own reply).
# We just stay quiet and forget the conversation.
STOP_WORDS = {"stop", "stopall", "unsubscribe", "cancel", "end", "quit", "revoke", "optout"}

# Menu wording per language lives in data/sms/menus.json so reviewers' fixes can
# be imported without editing code (scripts/import_sms_review.py).
MENU_PATH = DATA_DIR / "menus.json"
MENUS: dict[str, dict[str, str]] = json.loads(MENU_PATH.read_text(encoding="utf-8"))


# Demo partner(s) for the text line. Keep in step with frontend/src/partners/index.ts.
# The keyword is what a person texts to start the partner's version.
PARTNERS: dict[str, dict] = {
    "tenant": {
        "slug": "chicago-tenant-help",
        "name": "Chicago Tenant Help Desk",
        "subjects": ["housing", "repairs"],
    },
}


def menu(lang: str, key: str) -> str:
    """A menu string in the user's language, falling back to English."""
    return MENUS.get(lang, {}).get(key) or MENUS["en"][key]


def partner_for_keyword(text: str) -> dict | None:
    return PARTNERS.get(text.strip().lower())


def topic_menu(lang: str, subjects: list[str] | None = None) -> str:
    """The topic menu, limited to a partner's subjects when one is set. Digits
    stay the same (1 housing ... 4 benefits) so they match SUBJECT_BY_DIGIT."""
    full = menu(lang, "topic")
    if not subjects:
        return full
    head, *lines = full.split("\n")
    keep = [ln for ln in lines if SUBJECT_BY_DIGIT.get(ln.split(" ", 1)[0]) in subjects]
    return "\n".join([head, *keep])


@lru_cache(maxsize=1)
def _faqs() -> list[dict]:
    if not FAQ_PATH.exists():
        return []
    return json.loads(FAQ_PATH.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _review() -> dict:
    if not REVIEW_PATH.exists():
        return {}
    return json.loads(REVIEW_PATH.read_text(encoding="utf-8"))


def faqs_for(subject: str, lang: str) -> tuple[list[dict], bool]:
    """Numbered questions for a topic. Returns (rows, fell_back_to_english)."""
    rows = [f for f in _faqs() if f["subject"] == subject and f["lang"] == lang]
    if rows:
        return rows, False
    return [f for f in _faqs() if f["subject"] == subject and f["lang"] == "en"], lang != "en"


def find_faq(subject: str, lang: str, choice: str) -> dict | None:
    if not choice.isdigit():
        return None
    rows, _ = faqs_for(subject, lang)
    i = int(choice) - 1
    return rows[i] if 0 <= i < len(rows) else None


def is_verified(row: dict) -> bool:
    return row.get("lang") == "en" or row.get("status") == "verified"


def menus_verified(lang: str) -> bool:
    return lang == "en" or _review().get(lang, {}).get("sms_menus", {}).get("status") == "verified"


def answers_verified(lang: str) -> bool:
    """True once a native speaker has reviewed AI answers' glossary and sample
    answers for this language. AI answers are never reviewed one by one, so the
    site and texts keep saying 'machine-assisted' until then."""
    return lang == "en" or _review().get(lang, {}).get("ai_answers", {}).get("status") == "verified"


# ---------------------------------------------------------------- formatting

_MD = re.compile(r"\*\*|__|`|^#+\s*", re.MULTILINE)
_SENTENCE_END = re.compile(r"(?<=[.!?。！？])\s+|(?<=[。！？])")


def plain(text: str) -> str:
    """Strip the light markdown /ask answers may use; turn bullets into lines."""
    text = _MD.sub("", text or "")
    text = re.sub(r"^\s*[-*]\s+", "• ", text, flags=re.MULTILINE)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def answer_limit(lang: str) -> int:
    """Rough character budget for the main answer. Languages outside basic Latin
    are billed in 70-character segments, so keep them shorter."""
    return {"en": 480, "zh": 160}.get(lang, 360)


def first_sentences(text: str, limit: int) -> str:
    """As many whole sentences as fit in `limit` characters."""
    out = ""
    for s in _SENTENCE_END.split(text.strip()):
        s = s.strip()
        if not s:
            continue
        candidate = f"{out} {s}".strip() if out else s
        if len(candidate) > limit:
            break
        out = candidate
    return out or (text[: limit - 1].rstrip() + "…")


def _org_line(org: dict | None) -> str:
    if not org or not org.get("name"):
        return ""
    reach = org.get("phone") or org.get("url") or ""
    return f"{org['name']}: {reach}".strip(": ")


def shorten(result: dict, lang: str) -> str:
    """Turn an /ask result into one text message."""
    lines: list[str] = []
    if result.get("refused"):
        lines.append(plain(result.get("answer", "")))
        org = result.get("refusal_org") or {}
        if org.get("name"):
            lines.append(f"{menu(lang, 'help_line')} {_org_line(org)}")
        handoff = result.get("handoff") or {}
        if handoff.get("url"):
            lines.append(handoff["url"])
        lines.append(menu(lang, "more"))
        return "\n".join(x for x in lines if x)

    if result.get("reason") == "error":
        return menu(lang, "error")

    lines.append(first_sentences(plain(result.get("answer", "")), answer_limit(lang)))
    contact = result.get("contact") or {}
    if contact.get("name"):
        lines.append(f"{menu(lang, 'help_line')} {_org_line(contact)}")
    if result.get("confidence") == "low":
        handoff = result.get("handoff") or {}
        if handoff.get("name"):
            lines.append(f"{menu(lang, 'low')} {handoff['name']} {handoff.get('url', '')}".strip())
    lines.append(f"{menu(lang, 'read_more')} rightswithinreach.org/chat")
    if not answers_verified(lang):
        lines.append(menu(lang, "unreviewed"))
    lines.append(menu(lang, "more"))
    return "\n".join(x for x in lines if x)


def reset_caches() -> None:
    """For tests and after editing the JSON files without restarting."""
    _faqs.cache_clear()
    _review.cache_clear()
