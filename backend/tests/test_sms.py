# test_sms.py
# Tests for the text-message line. No Twilio or Claude calls: the signature check,
# the sender and the /ask pipeline are all replaced with fakes.

import json

import pytest
from fastapi.testclient import TestClient

import backend.api.sms as sms
from backend.api import sms_content
from backend.main import app

client = TestClient(app)
PHONE = "+13125550100"


@pytest.fixture(autouse=True)
def configured(monkeypatch):
    for k, v in {
        "TWILIO_ACCOUNT_SID": "ACtest", "TWILIO_AUTH_TOKEN": "token",
        "TWILIO_PHONE_NUMBER": "+13125550000",
        "SMS_WEBHOOK_URL": "https://example.test/api/sms", "SMS_SALT": "salt",
    }.items():
        monkeypatch.setenv(k, v)
    monkeypatch.setattr(sms, "_valid_signature", lambda form, sig: True)
    sent = []
    monkeypatch.setattr(sms, "_send", lambda to, body: sent.append((to, body)))
    sms._STATE.clear()
    sms_content.reset_caches()
    yield sent
    sms._STATE.clear()


def text(body, phone=PHONE):
    return client.post("/api/sms", data={"From": phone, "Body": body})


def walk(*messages):
    r = None
    for m in messages:
        r = text(m)
    return r


# ------------------------------------------------------------ plumbing

def test_not_configured_returns_503(monkeypatch):
    monkeypatch.delenv("TWILIO_AUTH_TOKEN")
    assert text("hi").status_code == 503


def test_bad_signature_rejected(monkeypatch):
    monkeypatch.setattr(sms, "_valid_signature", lambda form, sig: False)
    assert text("hi").status_code == 403


def test_reply_is_twiml():
    r = text("hi")
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("application/xml")
    assert "<Message>" in r.text


def test_phone_number_is_not_stored_in_plain_text():
    text("hi")
    assert PHONE not in json.dumps(list(sms._STATE.keys()))


# ------------------------------------------------------------ the flow

def test_first_text_shows_language_menu():
    r = text("hello")
    assert "Español" in r.text and "Tiếng Việt" in r.text


def test_picking_language_shows_disclaimer_and_topics():
    r = walk("hi", "2")
    assert "no asesoría legal" in r.text
    assert "Vivienda" in r.text


def test_full_walk_to_numbered_answer():
    r = walk("hi", "1", "1", "60637")
    assert "type your own question" in r.text
    r = text("2")  # security deposit question on the Housing page
    assert "deposit" in r.text.lower()
    assert "Cook County Legal Aid for Housing" in r.text   # same referral as the website
    assert "rightswithinreach.org/housing" in r.text
    assert "MENU" in r.text


def test_zip_can_be_skipped_and_bad_zip_reasks():
    r = walk("hi", "1", "2", "123")
    assert "ZIP" in r.text
    r = text("0")
    assert "1." in r.text


def test_invalid_choices_repeat_the_menu():
    assert "Español" in walk("hi", "9").text
    assert "Pick a topic" in walk("hi", "1", "7").text


def test_keywords():
    walk("hi", "1", "1", "0")
    assert "Pick a topic" in text("TOPIC").text
    assert "Español" in text("menu").text
    assert "911" in text("help").text


def test_stop_forgets_conversation_and_sends_nothing():
    walk("hi", "1")
    r = text("STOP")
    assert "<Message>" not in r.text
    assert sms._STATE == {}


def test_unreviewed_language_is_labeled():
    r = walk("hi", "4")  # Tagalog: menus are drafts until reviewed
    assert "sinusuri pa" in r.text


def test_polish_falls_back_to_english_faqs_with_note():
    r = walk("hi", "6", "1", "0")
    assert "po angielsku" in r.text
    assert "landlord" in r.text.lower()


def test_rate_limit(monkeypatch):
    monkeypatch.setattr(sms, "_MAX_PER_HOUR", 3)
    walk("hi", "1", "1")
    assert "<Message>" not in text("0").text


# ------------------------------------------------------------ typed questions

def test_typed_question_replies_wait_then_sends_answer(monkeypatch, configured):
    fake = {
        "refused": False, "reason": None, "confidence": "high",
        "answer": "**The law says** landlords must return deposits within 45 days. "
                  "There are exceptions. More details follow here.",
        "contact": {"name": "Lawyers' Committee for Better Housing", "phone": "312-347-7600"},
    }
    calls = []

    def fake_handle(question, language, **kw):
        calls.append((question, language, kw))
        return fake

    monkeypatch.setattr("backend.api.ask._handle", fake_handle)
    walk("hi", "1", "1", "60637")
    r = text("My landlord kept my whole deposit after I moved out")
    assert "One moment" in r.text

    assert calls and calls[0][2]["state"] == "IL" and calls[0][2]["subject"] == "housing"
    to, body = configured[-1]
    assert to == PHONE
    assert "**" not in body
    assert "45 days" in body
    assert "312-347-7600" in body


def test_typed_refusal_includes_referral(monkeypatch, configured):
    monkeypatch.setattr("backend.api.ask._handle", lambda q, lang, **kw: {
        "refused": True, "reason": "immigration",
        "answer": "I can't help with immigration here, but here's who can.",
        "refusal_org": {"name": "ICIRR Family Support Hotline", "phone": "855-435-7693"},
        "handoff": {"name": "Illinois Legal Aid Online", "url": "https://www.illinoislegalaid.org"},
    })
    walk("hi", "1", "4", "0")
    text("How do I renew my green card please")
    body = configured[-1][1]
    assert "immigration" in body and "855-435-7693" in body


def test_typed_question_failure_still_replies(monkeypatch, configured):
    def boom(*a, **k):
        raise RuntimeError("down")
    monkeypatch.setattr("backend.api.ask._handle", boom)
    walk("hi", "2", "2", "0")
    text("Un cobrador de deudas me llama todos los días")
    assert "Lo siento" in configured[-1][1]


# ------------------------------------------------------------ partner

def test_partner_keyword_limits_topics():
    r = text("TENANT")
    assert "Chicago Tenant Help Desk" in r.text
    r = text("1")
    assert "Housing" in r.text and "Benefits" not in r.text
    assert "Pick a topic" in text("4").text   # benefits not offered by this partner


# ------------------------------------------------------------ content checks

def test_every_language_has_every_menu_key():
    keys = set(sms_content.MENUS["en"])
    for lang, block in sms_content.MENUS.items():
        assert set(block) == keys, lang


def test_faqs_match_english_ids():
    rows = json.loads(sms_content.FAQ_PATH.read_text(encoding="utf-8"))
    en_ids = {r["id"] for r in rows if r["lang"] == "en"}
    assert len(en_ids) == 16
    for r in rows:
        assert r["id"] in en_ids
        assert r["status"] in {"draft", "verified"}


def test_shorten_respects_length_and_strips_markdown():
    long = " ".join(["This is one sentence about the law."] * 40)
    out = sms_content.shorten({"refused": False, "answer": long, "confidence": "high"}, "en")
    assert len(out) < 700 and "**" not in out


def test_reviewed_glossary_file_overrides_builtin(tmp_path, monkeypatch):
    import backend.api.glossary as g
    (tmp_path / "pl.json").write_text('{"eviction": "eksmisja (sprawdzone)"}', encoding="utf-8")
    monkeypatch.setattr(g, "_GLOSSARY_DIR", tmp_path)
    monkeypatch.setattr(g, "GLOSSARIES", {"pl": {"eviction": "eksmisja"}})
    g._load_reviewed()
    assert "eksmisja (sprawdzone)" in g.glossary_block("pl")


def test_referral_matches_website_and_adds_language_counselor():
    r = walk("hi", "3", "1", "60616", "2")   # Chinese, housing, Chinatown ZIP
    assert "Cook County Legal Aid for Housing" in r.text
    assert "会说中文的住房咨询员" in r.text
    r = walk("hi", "1", "4", "0", "1")       # English benefits: no counselor line
    assert "Legal Aid Chicago" in r.text and "counselor" not in r.text


def test_all_caps_names_are_tidied():
    assert sms.nice_name("YWCA METROPOLITAN CHICAGO") == "YWCA Metropolitan Chicago"
    assert sms.nice_name("Legal Aid Chicago") == "Legal Aid Chicago"


@pytest.mark.parametrize("q,cat", [
    ("Can I get deported?", "immigration"), ("My visas expired", "immigration"),
    ("How does naturalization work", "immigration"), ("My son was arrested", "criminal"),
    ("I got divorced last year", "family"), ("He has two felonies", "criminal"),
])
def test_refusal_patterns_catch_word_endings(q, cat):
    import re
    from backend.api.ask import REFUSAL_PATTERNS
    assert re.search(REFUSAL_PATTERNS[cat], q.lower())


@pytest.mark.parametrize("q,expected", [
    ("My landlord threatened to call immigration on me", None),
    ("My landlord says he will report me because I'm undocumented", None),
    ("Can my landlord ask about my immigration status?", None),
    ("Can I get deported if I report my landlord?", "immigration"),
    ("My landlord took my green card", "immigration"),
    ("Can immigration come to my job?", "immigration"),
    ("Can immigrants get Medicaid?", None),
])
def test_landlord_immigration_threats_are_housing(q, expected):
    from backend.api.ask import _category
    assert _category(q) == expected
