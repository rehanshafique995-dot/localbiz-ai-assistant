from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app


ROYAL_DENTAL_CASES = [
    ("Hello", "GREETING", "business_profile"),
    ("What can you do for me?", "HELP", "business_profile"),
    ("What dental services are available?", "SERVICES", "business_profile"),
    ("Tell me about the Teeth cleaning cost?", "SERVICE_DETAIL", "business_profile_and_notes"),
    ("how can I book the appointment?", "BOOKING_PROCESS", "business_profile_and_notes"),
    ("what is booking process", "BOOKING_PROCESS", "business_profile_and_notes"),
    ("is there any website of the clinic?", "WEBSITE", "business_profile"),
    ("what are the pricings", "PRICING", "business_profile_and_notes"),
    ("what are the contact details?", "CONTACT", "business_profile"),
    ("what is the mail of the clinic?", "EMAIL", "business_profile"),
    ("Where is the clinic located?", "LOCATION", "business_profile"),
    ("random unclear message", "UNKNOWN", "fallback"),
]

FITCORE_CASES = [
    ("What services do you offer?", "SERVICES"),
    ("What are your timings?", "OPENING_HOURS"),
    ("How much is membership?", "SERVICE_DETAIL"),
    ("Where are you located?", "LOCATION"),
]

BUSINESS_NOTES = "Today only: free consultation for first-time customers."


def assert_case(client: TestClient, business_id: str, message: str, expected_intent: str, expected_source: str | None = None) -> None:
    response = client.post(
        "/api/chat",
        json={
            "business_id": business_id,
            "message": message,
            "business_notes": BUSINESS_NOTES,
            "tone": "professional",
            "use_mock": True,
        },
    )
    response.raise_for_status()
    data = response.json()

    assert data["intent"] == expected_intent, data
    if expected_source is not None:
        assert data["source_type"] == expected_source, data
    if expected_intent != "UNKNOWN":
        assert data["source_type"] != "fallback", data

    print(
        f"{business_id} | {message} -> "
        f"{data['intent']} | {data['confidence']} | {data['source_type']} | {data['answer'][:160]}"
    )


def main() -> None:
    client = TestClient(app)
    health = client.get("/api/health")
    health.raise_for_status()
    print(f"health: {health.json()['status']}")

    for message, expected_intent, expected_source in ROYAL_DENTAL_CASES:
        assert_case(client, "royal_dental_clinic", message, expected_intent, expected_source)

    for message, expected_intent in FITCORE_CASES:
        assert_case(client, "fitcore_gym", message, expected_intent)


if __name__ == "__main__":
    main()
