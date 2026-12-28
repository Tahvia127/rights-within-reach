"""
Text-line simulator: try the SMS conversation in your terminal, no Twilio needed.

    python scripts/sms_simulator.py                 # interactive
    python scripts/sms_simulator.py hi 2 1 60637 2  # scripted, prints each reply

Each reply shows its length and how many SMS segments it would cost. Typed
questions call the real /ask pipeline, so they need ANTHROPIC_API_KEY in
backend/.env (numbered questions don't).
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.api import sms  # noqa: E402


def segments(text: str) -> int:
    gsm = all(ord(ch) < 128 for ch in text)   # close enough to GSM-7 for budgeting
    single, multi = (160, 153) if gsm else (70, 67)
    n = len(text)
    return 1 if n <= single else math.ceil(n / multi)


def show(reply: str) -> None:
    print("\n" + reply)
    print(f"   [{len(reply)} chars, about {segments(reply)} segment(s)]\n")


def main() -> None:
    convo = sms._new_convo(0)
    scripted = sys.argv[1:]
    inputs = iter(scripted) if scripted else None
    while True:
        try:
            msg = next(inputs) if inputs else input("you> ")
        except (StopIteration, EOFError):
            break
        if scripted:
            print(f"you> {msg}")
        reply = sms.step(convo, msg)
        if reply is sms._TYPED:
            show(sms.menu(convo["lang"], "wait"))
            sent: list[str] = []
            sms._send = lambda to, body: sent.append(body)   # print instead of texting
            sms.answer_typed(dict(convo), msg, "+10000000000")
            show(sent[-1] if sent else "(no reply)")
        else:
            show(reply)


if __name__ == "__main__":
    main()
