from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app


def post_chat(client: TestClient, business_id: str, message: str) -> dict:
    response = client.post(
        "/api/chat",
        json={
            "business_id": business_id,
            "message": message,
            "tone": "professional",
            "language": "English",
            "use_mock": False,
        },
    )
    response.raise_for_status()
    return response.json()


def main() -> None:
    client = TestClient(app)

    services = post_chat(client, "royal_dental_clinic", "What dental services are available?")
    assert services["intent"] == "SERVICES", services
    for service in ("dental consultation", "teeth cleaning", "tooth filling", "root canal", "teeth whitening"):
        assert service in services["answer"].lower(), services
    assert services["source_type"] in {"llm", "business_profile"}, services

    website = post_chat(client, "royal_dental_clinic", "Do you have a website?")
    assert website["intent"] == "WEBSITE", website
    assert "https://royaldental.example.com" in website["answer"], website

    membership = post_chat(client, "fitcore_gym", "How much is membership?")
    assert membership["intent"] == "SERVICE_DETAIL", membership
    assert "PKR 7,500" in membership["answer"], membership

    for message in ("What is the Bitcoin price today?", "Can you write Python code for me?"):
        out_of_scope = post_chat(client, "royal_dental_clinic", message)
        assert out_of_scope["intent"] == "UNKNOWN", out_of_scope
        assert out_of_scope["source_type"] == "fallback", out_of_scope
        assert "outside the business FAQ" in out_of_scope["answer"], out_of_scope

    print("ollama guardrails ok")
    print(f"services source: {services['source_type']} | {services['answer'][:140]}")
    print(f"website source: {website['source_type']} | {website['answer']}")
    print(f"membership source: {membership['source_type']} | {membership['answer'][:140]}")


if __name__ == "__main__":
    main()
