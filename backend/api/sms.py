"""
sms.py
The text-message line (Twilio). Someone texts the number, picks a language, a
topic and (optionally) a ZIP code, then either picks a numbered question or
types their own.

- Numbered questions reply instantly with the same FAQ text the website shows
  (data/sms/faqs.json), plus the best local org for their ZIP and language.
- Typed questions go through the same /ask pipeline as the website (_handle), so
  refusals, sources, glossary, jurisdiction and referrals all behave the same.
  Twilio gives a webhook about 15 seconds, and /ask can take longer, so the
  webhook replies "one moment" and a background task sends the answer.

Privacy: phone numbers are hashed with SMS_SALT and kept in memory only, for at
most SMS_TTL_MINUTES. No message text is logged. Analytics records only that an
SMS turn happened, with its language and topic.

Env vars: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER,
SMS_WEBHOOK_URL (the exact public URL set in Twilio), SMS_SALT.
Until they are set, the endpoint answers 503 and does nothing.
"""

from __future__ import annotations

import hashlib
import os
import re
import threading
import time

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request, Response

from backend.analytics import record
from backend.api.sms_content import (
    HELP_WORDS, LANG_BY_DIGIT, LANG_WORDS, LANGUAGE_MENU, RESET_WORDS, STOP_WORDS,
    SUBJECT_BY_DIGIT, TOPIC_WORDS, faqs_for, find_faq, is_verified, menu,
    menus_verified, partner_for_keyword, shorten, topic_menu,
)
from backend.services.orgs import find_orgs
from backend.services.routing import SUBJECT_TO_TOPIC

router = APIRouter()

_TTL = int(os.getenv("SMS_TTL_MINUTES", "30")) * 60
_MAX_PER_HOUR = int(os.getenv("SMS_MAX_PER_HOUR", "40"))
_MIN_QUESTION_CHARS = 8

_STATE: dict[str, dict] = {}
_LOCK = threading.Lock()


# ------------------------------------------------------------------ plumbing

def _configured() -> bool:
    return all(os.getenv(k) for k in (
        "TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_PHONE_NUMBER",
        "SMS_WEBHOOK_URL", "SMS_SALT"))


def _valid_signature(form: dict, signature: str) -> bool:
    from twilio.request_validator import RequestValidator
    validator = RequestValidator(os.environ["TWILIO_AUTH_TOKEN"])
    return validator.validate(os.environ["SMS_WEBHOOK_URL"], form, signature)


def _send(to: str, body: str) -> None:
    """Send one SMS with Twilio's API. Tests replace this function."""
    from twilio.rest import Client
    Client(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"]).messages.create(
        to=to, from_=os.environ["TWILIO_PHONE_NUMBER"], body=body)


def _twiml(text: str | None) -> Response:
    from twilio.twiml.messaging_response import MessagingResponse
    resp = MessagingResponse()
    if text:
        resp.message(text)
    return Response(content=str(resp), media_type="application/xml")


def _hash(phone: str) -> str:
    return hashlib.sha256((os.environ.get("SMS_SALT", "") + phone).encode()).hexdigest()


def _new_convo(now: float) -> dict:
    return {"step": "language", "lang": "en", "subject": None, "zip": None,
            "partner": None, "seen": now, "count": 0, "hour": now}


def _convo(key: str) -> dict:
    now = time.time()
    with _LOCK:
        # Drop expired conversations so memory never grows without bound.
        for k in [k for k, c in _STATE.items() if now - c["seen"] > _TTL]:
            del _STATE[k]
        c = _STATE.get(key)
        if c is None:
            c = _STATE[key] = _new_convo(now)
        if now - c["hour"] > 3600:
            c["count"], c["hour"] = 0, now
        c["count"] += 1
        c["seen"] = now
        return c


# ------------------------------------------------------------------ endpoint

@router.post("/sms")
async def sms(request: Request, background: BackgroundTasks):
    if not _configured():
        raise HTTPException(status_code=503, detail="SMS line not configured")

    form = {k: str(v) for k, v in (await request.form()).items()}
    if not _valid_signature(form, request.headers.get("X-Twilio-Signature", "")):
        raise HTTPException(status_code=403)

    phone = form.get("From", "")
    body = (form.get("Body") or "").strip()
    key = _hash(phone)

    if body.lower() in STOP_WORDS:
        with _LOCK:
            _STATE.pop(key, None)
        return _twiml(None)          # Twilio sends its own opt-out reply

    c = _convo(key)
    if c["count"] > _MAX_PER_HOUR:
        return _twiml(None)          # quietly ignore floods

    reply = step(c, body)
    if reply == _TYPED:
        background.add_task(answer_typed, dict(c), body, phone)
        reply = menu(c["lang"], "wait")

    record(request, kind="sms", language=c["lang"], topic=c["subject"] or None,
           reason=c["step"])
    return _twiml(reply)


# ------------------------------------------------------------------ the flow

_TYPED = object()   # sentinel: "this is a typed question, answer in background"


def step(c: dict, body: str):
    """Advance one conversation by one message. Returns the reply text, or
    _TYPED when the message is a free-text question for the /ask pipeline."""
    t = body.strip().lower()
    lang = c["lang"]

    partner = partner_for_keyword(t)
    if partner:
        c.update(partner=partner, step="language", subject=None, zip=None)
        return f"{partner['name']}, powered by Rights Within Reach.\n{LANGUAGE_MENU}"
    if t in RESET_WORDS or t in LANG_WORDS:
        c.update(step="language", subject=None)
        return LANGUAGE_MENU
    if t in HELP_WORDS:
        return menu(lang, "help")
    if t in TOPIC_WORDS:
        c["step"] = "topic"
        return _topics(c)

    if c["step"] == "language":
        if t not in LANG_BY_DIGIT:
            return LANGUAGE_MENU
        c.update(lang=LANG_BY_DIGIT[t], step="topic")
        lang = c["lang"]
        parts = [menu(lang, "first"), _topics(c)]
        if not menus_verified(lang):
            parts.append(menu(lang, "unreviewed"))
        return "\n\n".join(parts)

    if c["step"] == "topic":
        subjects = (c["partner"] or {}).get("subjects")
        if t not in SUBJECT_BY_DIGIT or (subjects and SUBJECT_BY_DIGIT[t] not in subjects):
            return _topics(c)
        c.update(subject=SUBJECT_BY_DIGIT[t], step="zip")
        return menu(lang, "zip")

    if c["step"] == "zip":
        if t == "0":
            c.update(zip=None, step="question")
        elif re.fullmatch(r"\d{5}", t):
            c.update(zip=t, step="question")
        else:
            return menu(lang, "zip")
        return question_menu(c)

    if c["step"] == "question":
        row = find_faq(c["subject"], lang, t)
        if row:
            return faq_reply(c, row)
        if len(body.strip()) < _MIN_QUESTION_CHARS:
            return question_menu(c)
        return _TYPED

    return LANGUAGE_MENU


def _topics(c: dict) -> str:
    return topic_menu(c["lang"], (c["partner"] or {}).get("subjects"))


def question_menu(c: dict) -> str:
    rows, fell_back = faqs_for(c["subject"], c["lang"])
    lines = [menu(c["lang"], "en_fallback")] if fell_back else []
    lines += [f"{i}. {r['q']}" for i, r in enumerate(rows, start=1)]
    lines.append(menu(c["lang"], "or_type"))
    return "\n".join(x for x in lines if x)


def local_org(c: dict) -> dict | None:
    """Best verified local org for this topic, ZIP and language (Illinois)."""
    topic = SUBJECT_TO_TOPIC.get(c["subject"] or "")
    orgs = find_orgs(state="IL", topic=topic, language=c["lang"],
                     zip_code=c["zip"], limit=3)
    with_phone = [o for o in orgs if o.get("phone")]
    return (with_phone or orgs or [None])[0]


def faq_reply(c: dict, row: dict) -> str:
    lang = c["lang"]
    parts = [row["a"]]
    org = local_org(c)
    if org:
        reach = org.get("phone") or org.get("url") or ""
        parts.append(f"{menu(lang, 'help_line')} {org['name']}: {reach}".rstrip(": "))
    parts.append(f"{menu(lang, 'read_more')} {row['link']}")
    if not is_verified(row):
        parts.append(menu(lang, "unreviewed"))
    parts.append(menu(lang, "more"))
    return "\n".join(parts)


def answer_typed(c: dict, question: str, phone: str) -> None:
    """Runs after the webhook has returned. Never raises: a person always gets
    some reply, even if Claude or Twilio has a problem."""
    lang = c["lang"]
    try:
        from backend.api.ask import _handle
        result = _handle(question, lang, area=None, zip_code=c["zip"],
                         subject=c["subject"], state="IL", locality=None)
        text = shorten(result, lang)
    except Exception as e:  # noqa: BLE001
        print(f"[sms] answer failed: {type(e).__name__}")
        text = menu(lang, "error")
    try:
        _send(phone, text)
    except Exception as e:  # noqa: BLE001
        print(f"[sms] send failed: {type(e).__name__}")
