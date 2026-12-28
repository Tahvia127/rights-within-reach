# test_env.py
# Checks that the env vars the deployed backend actually uses are set.
# These only make sense against a real backend/.env (or the Railway variables),
# so they are skipped unless you ask for them:
#
#     RWR_CHECK_ENV=1 pytest backend/tests/test_env.py
#
# (Earlier versions required DATABASE_URL, REDIS_URL, SENTRY_* and others the
# code does not use, so the suite always failed locally.)

import os

import pytest
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

pytestmark = pytest.mark.skipif(os.getenv("RWR_CHECK_ENV") != "1",
                                reason="set RWR_CHECK_ENV=1 to check deployment env vars")

REQUIRED = ["ANTHROPIC_API_KEY", "ALLOWED_ORIGINS"]

# The text line stays off (503) until all of these are set.
SMS = ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_PHONE_NUMBER", "SMS_WEBHOOK_URL", "SMS_SALT"]

# The privacy policy promises these stay off.
MUST_BE_OFF = ["ANALYTICS_LOG_QUESTIONS", "QUESTION_GAP_LOG", "ANALYTICS_HASH_IP"]


@pytest.mark.parametrize("key", REQUIRED)
def test_required_env_var_present(key):
    assert os.environ.get(key), f"{key} is missing or empty"


@pytest.mark.parametrize("key", SMS)
def test_sms_env_var_present(key):
    assert os.environ.get(key), f"{key} is missing; the text line will answer 503"


@pytest.mark.parametrize("key", MUST_BE_OFF)
def test_privacy_settings_off(key):
    assert os.environ.get(key, "0") in {"", "0"}, f"{key} is on, but the Privacy Policy says it is off"
