from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ThemePreset = Literal["clinic", "restaurant", "salon", "gym", "store"]
TonePreset = Literal["professional", "friendly", "concise", "premium", "energetic", "supportive", "luxury"]
ConfidenceLevel = Literal["high", "medium", "low"]
SourceType = Literal["business_profile", "business_notes", "business_profile_and_notes", "fallback", "llm"]
IntentName = Literal[
    "GREETING",
    "HELP",
    "SERVICES",
    "SERVICE_DETAIL",
    "OPENING_HOURS",
    "LOCATION",
    "CONTACT",
    "EMAIL",
    "WEBSITE",
    "PRICING",
    "BOOKING",
    "BOOKING_PROCESS",
    "PROMOTION_OR_NOTES",
    "BUSINESS_OVERVIEW",
    "UNKNOWN",
]


class ContactInfo(BaseModel):
    model_config = ConfigDict(extra="forbid")

    phone: str
    whatsapp: str | None = None
    email: str | None = None
    website: str | None = None


class CallToAction(BaseModel):
    model_config = ConfigDict(extra="forbid")

    label: str
    type: Literal["booking", "call", "order", "visit", "consultation"]
    value: str


class FAQItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question: str
    answer: str
    tags: list[str] = Field(default_factory=list)


class ServiceDetail(BaseModel):
    model_config = ConfigDict(extra="forbid")

    description: str
    price_note: str | None = None
    duration: str | None = None


class BusinessProfile(BaseModel):
    model_config = ConfigDict(extra="forbid")

    business_id: str = Field(..., min_length=3)
    business_name: str
    business_type: str
    short_description: str
    services: list[str] = Field(default_factory=list)
    opening_hours: str
    location: str
    contact: ContactInfo
    pricing_notes: str
    booking_policy: str
    booking_process: list[str] = Field(default_factory=list)
    business_notes: str | None = None
    policies: list[str] = Field(default_factory=list)
    faqs: list[FAQItem] = Field(default_factory=list)
    service_details: dict[str, ServiceDetail] = Field(default_factory=dict)
    tone: TonePreset = "professional"
    preferred_language: str = "English"
    theme_preset: ThemePreset
    call_to_action: CallToAction


class BusinessProfileSummary(BaseModel):
    model_config = ConfigDict(extra="forbid")

    business_id: str
    business_name: str
    business_type: str
    short_description: str
    theme_preset: ThemePreset
    tone: TonePreset


class MemoryMessage(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    business_id: str
    message: str = Field(..., min_length=1, max_length=1200)
    session_id: str | None = None
    tone: TonePreset | None = None
    language: str | None = None
    business_notes: str | None = Field(default=None, max_length=2000)
    custom_business_info: str | None = Field(default=None, max_length=2000)
    use_mock: bool = True


class ChatResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    session_id: str
    business_id: str
    answer: str
    suggested_followups: list[str]
    cta: CallToAction
    confidence: ConfidenceLevel
    source_type: SourceType
    intent: IntentName
    memory_turns: int
    used_langchain: bool = False


class HealthResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["ok"]
    service: str
    version: str


class PdfUploadPlaceholderResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["planned"]
    message: str
    accepted_formats: list[str]
