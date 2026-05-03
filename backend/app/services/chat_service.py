from __future__ import annotations

import asyncio
import json
import re
import urllib.request
from uuid import uuid4

from app.core.config import Settings
from app.models.schemas import BusinessProfile, ChatRequest, ChatResponse, IntentName, MemoryMessage, ServiceDetail
from app.services.business_profiles import BusinessProfileService
from app.services.memory import ConversationMemoryStore

try:
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_openai import ChatOpenAI
except Exception:  # pragma: no cover - optional dependency path for local mock demos
    ChatPromptTemplate = None
    ChatOpenAI = None


PRICING_WORDS = (
    "price",
    "prices",
    "pricing",
    "pricings",
    "cost",
    "costs",
    "fee",
    "fees",
    "charge",
    "charges",
    "rate",
    "rates",
    "how much",
    "membership fee",
    "package price",
)

NOTE_WORDS = (
    "today",
    "offer",
    "offers",
    "discount",
    "promotion",
    "promo",
    "deal",
    "free consultation",
    "note",
    "notes",
    "special",
)

INTENT_KEYWORDS: dict[IntentName, tuple[str, ...]] = {
    "GREETING": ("hello", "hi", "hey", "assalam", "salam", "good morning", "good evening"),
    "HELP": ("what can you do", "how can you help", "help me", "what do you do", "what you can do"),
    "SERVICES": ("services", "service", "offer", "offers", "provide", "available", "facilities", "treatments", "menu", "packages"),
    "OPENING_HOURS": ("timing", "timings", "time", "hours", "open", "close", "opening", "closing", "schedule", "when are you open"),
    "LOCATION": ("location", "address", "where", "visit", "come", "directions", "located", "reach there"),
    "CONTACT": ("contact", "phone", "call", "number", "whatsapp", "mobile", "reach you", "contact details"),
    "EMAIL": ("email", "mail", "e-mail", "gmail"),
    "WEBSITE": ("website", "web site", "site", "link", "online page"),
    "PRICING": PRICING_WORDS,
    "BOOKING": ("book", "booking", "appointment", "reserve", "reservation", "schedule appointment", "slot"),
    "BOOKING_PROCESS": ("booking process", "how to book", "how can i book", "steps to book", "appointment process", "how can i book the appointment"),
    "PROMOTION_OR_NOTES": NOTE_WORDS,
    "BUSINESS_OVERVIEW": ("about", "overview", "tell me about", "describe", "introduction"),
}

STOP_WORDS = {
    "a",
    "an",
    "and",
    "are",
    "can",
    "do",
    "does",
    "for",
    "how",
    "i",
    "is",
    "me",
    "of",
    "the",
    "to",
    "what",
    "you",
    "your",
}

SERVICE_DETAIL_HINTS = {
    "battery",
    "braces",
    "burger",
    "canal",
    "cleaning",
    "facial",
    "facials",
    "haircut",
    "laptop",
    "makeup",
    "membership",
    "repair",
    "replacement",
    "screen",
    "training",
    "whitening",
}

OUT_OF_SCOPE_KEYWORDS = (
    "bitcoin",
    "crypto",
    "stock market",
    "forex",
    "weather",
    "news",
    "president",
    "prime minister",
    "election",
    "politics",
    "football",
    "cricket",
    "movie",
    "recipe",
    "python code",
    "write code",
    "programming",
    "homework",
    "essay",
    "poem",
    "joke",
    "translate this",
    "summarize this",
    "capital of",
    "history of",
)

BUSINESS_CONTEXT_KEYWORDS = (
    "appointment",
    "book",
    "booking",
    "business",
    "call",
    "charges",
    "contact",
    "cost",
    "delivery",
    "email",
    "fee",
    "fees",
    "hours",
    "location",
    "mail",
    "menu",
    "open",
    "price",
    "pricing",
    "service",
    "services",
    "timing",
    "visit",
    "website",
    "whatsapp",
)

FOLLOWUPS_BY_INTENT: dict[IntentName, list[str]] = {
    "GREETING": ["What services are available?", "What are your opening hours?", "How can I contact you?"],
    "HELP": ["What services are available?", "Where are you located?", "How can I book?"],
    "SERVICES": ["What are your opening hours?", "How can I book an appointment?", "Where are you located?"],
    "SERVICE_DETAIL": ["How much does it cost?", "How can I book?", "What other services are available?"],
    "OPENING_HOURS": ["Where are you located?", "How can I contact you?", "Do I need an appointment?"],
    "LOCATION": ["What are your opening hours?", "How can I contact you?", "Do I need an appointment?"],
    "CONTACT": ["How can I book an appointment?", "Where are you located?", "What are your opening hours?"],
    "EMAIL": ["How can I contact you?", "What is your website?", "How can I book?"],
    "WEBSITE": ["How can I contact you?", "What services are available?", "Where are you located?"],
    "PRICING": ["Is there any offer today?", "How can I book a consultation?", "What services are available?"],
    "BOOKING": ["What is the booking process?", "Where are you located?", "What are your opening hours?"],
    "BOOKING_PROCESS": ["What are your opening hours?", "What services are available?", "How can I contact you?"],
    "PROMOTION_OR_NOTES": ["How much does it cost?", "How can I book?", "What services are available?"],
    "BUSINESS_OVERVIEW": ["What services are available?", "Where are you located?", "How can I contact you?"],
    "UNKNOWN": ["What services are available?", "Where are you located?", "How can I contact you?"],
}


class BusinessChatService:
    def __init__(
        self,
        settings: Settings,
        profile_service: BusinessProfileService,
        memory_store: ConversationMemoryStore,
    ) -> None:
        self.settings = settings
        self.profile_service = profile_service
        self.memory_store = memory_store

    async def answer(self, request: ChatRequest) -> ChatResponse:
        profile = self.profile_service.get_profile(request.business_id)
        session_id = request.session_id or f"demo_session_{uuid4().hex[:8]}"
        history = self.memory_store.get_history(session_id)

        if self._should_use_llm(request):
            llm_response = await self._answer_with_llm(profile, request, session_id, history)
            if llm_response is not None:
                self.memory_store.append_turn(session_id, request.message, llm_response.answer)
                return llm_response

        response = self._answer_with_profile_rules(profile, request, session_id, history)
        self.memory_store.append_turn(session_id, request.message, response.answer)
        return response

    def _should_use_llm(self, request: ChatRequest) -> bool:
        if request.use_mock:
            return False

        provider = self.settings.llm_provider.lower().strip()
        if provider == "ollama":
            return True
        if provider == "openai":
            return bool(
                self.settings.openai_api_key
                and ChatPromptTemplate is not None
                and ChatOpenAI is not None
            )
        return False

    async def _answer_with_llm(
        self,
        profile: BusinessProfile,
        request: ChatRequest,
        session_id: str,
        history: list[MemoryMessage],
    ) -> ChatResponse | None:
        provider = self.settings.llm_provider.lower().strip()
        if provider == "ollama":
            return await self._answer_with_ollama(profile, request, session_id, history)
        if provider == "openai":
            return await self._answer_with_langchain(profile, request, session_id, history)
        return None

    async def _answer_with_ollama(
        self,
        profile: BusinessProfile,
        request: ChatRequest,
        session_id: str,
        history: list[MemoryMessage],
    ) -> ChatResponse | None:
        base_response = self._answer_with_profile_rules(profile, request, session_id, history)
        intent = base_response.intent
        if intent == "UNKNOWN" or base_response.source_type == "fallback":
            return base_response

        prompt = (
            "You are LocalBiz AI Assistant, a branded FAQ chatbot for a local business. "
            "You must preserve the factual base answer. Do not add services, prices, locations, policies, or claims that are not in the base answer. "
            "Rewrite only for clarity and the requested tone. If the base answer is already good, return it unchanged. "
            "Return only valid JSON with these keys: answer, suggested_followups, confidence, intent.\n\n"
            f"Business name: {profile.business_name}\n"
            f"Business type: {profile.business_type}\n"
            f"Services: {self._format_list(profile.services)}\n"
            f"Opening hours: {profile.opening_hours}\n"
            f"Location: {profile.location}\n"
            f"Contact phone: {profile.contact.phone}\n"
            f"WhatsApp: {profile.contact.whatsapp or 'Not listed'}\n"
            f"Email: {profile.contact.email or 'Not listed'}\n"
            f"Website: {profile.contact.website or 'Not listed'}\n"
            f"Pricing notes: {profile.pricing_notes}\n"
            f"Booking policy: {profile.booking_policy}\n"
            f"Conversation memory:\n{self._history_to_text(history)}\n\n"
            f"Detected intent: {intent}\n"
            f"Requested tone: {request.tone or profile.tone}\n"
            f"Requested language: {request.language or profile.preferred_language}\n"
            f"Business notes:\n{self._business_notes(profile, request) or 'No extra business notes were provided.'}\n\n"
            f"Base factual answer to preserve:\n{base_response.answer}\n\n"
            f"Customer question: {request.message}"
        )
        payload = {
            "model": self.settings.llm_model,
            "stream": False,
            "format": "json",
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "Return concise business FAQ answers as strict JSON. "
                        "The JSON answer must preserve the base factual answer. "
                        "confidence must be high, medium, or low. intent must be one of the supported uppercase FAQ intents."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
            "options": {
                "temperature": 0.2,
                "num_predict": 320,
            },
        }

        try:
            raw = await self._post_ollama_json("/api/chat", payload)
            content = raw.get("message", {}).get("content") or raw.get("response") or ""
            parsed = self._parse_llm_json(content)
            answer = str(parsed.get("answer", "")).strip()
            if not answer:
                return base_response
            if not self._is_grounded_llm_answer(base_response.answer, answer, profile, intent):
                return base_response

            parsed_intent = parsed.get("intent") if parsed.get("intent") in FOLLOWUPS_BY_INTENT else intent
            parsed_confidence = parsed.get("confidence") if parsed.get("confidence") in {"high", "medium", "low"} else "medium"
            parsed_followups = parsed.get("suggested_followups")
            if isinstance(parsed_followups, list):
                suggested_followups = [str(item).strip() for item in parsed_followups if str(item).strip()][:3]
            else:
                suggested_followups = []

            return ChatResponse(
                session_id=session_id,
                business_id=profile.business_id,
                answer=answer,
                suggested_followups=suggested_followups or self._suggest_followups(profile, parsed_intent),
                cta=profile.call_to_action,
                confidence=parsed_confidence,
                source_type="llm",
                intent=parsed_intent,
                memory_turns=len(history) // 2,
                used_langchain=False,
            )
        except Exception:
            return base_response

    async def _post_ollama_json(self, path: str, payload: dict) -> dict:
        base_url = self.settings.ollama_base_url.rstrip("/")
        url = f"{base_url}{path}"
        body = json.dumps(payload).encode("utf-8")

        def send_request() -> dict:
            request = urllib.request.Request(
                url,
                data=body,
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=self.settings.llm_timeout_seconds) as response:
                return json.loads(response.read().decode("utf-8"))

        return await asyncio.to_thread(send_request)

    async def _answer_with_langchain(
        self,
        profile: BusinessProfile,
        request: ChatRequest,
        session_id: str,
        history: list[MemoryMessage],
    ) -> ChatResponse | None:
        prompt = ChatPromptTemplate.from_messages(
            [
                (
                    "system",
                    "You are LocalBiz AI Assistant, a branded FAQ chatbot for a local business. "
                    "Answer only from the business profile, business notes, and conversation memory. "
                    "Return strict JSON with keys: answer, suggested_followups, confidence, source_type, intent.",
                ),
                (
                    "human",
                    "Business profile JSON:\n{business_profile}\n\n"
                    "Conversation memory:\n{history}\n\n"
                    "Requested tone: {tone}\n"
                    "Requested language: {language}\n"
                    "Business notes:\n{business_notes}\n\n"
                    "Customer question: {question}",
                ),
            ]
        )
        model = ChatOpenAI(
            api_key=self.settings.openai_api_key,
            model=self.settings.llm_model,
            temperature=0.3,
        )
        chain = prompt | model

        try:
            raw = await chain.ainvoke(
                {
                    "business_profile": json.dumps(profile.model_dump(), indent=2),
                    "history": self._history_to_text(history),
                    "tone": request.tone or profile.tone,
                    "language": request.language or profile.preferred_language,
                    "business_notes": self._business_notes(profile, request) or "No extra business notes were provided.",
                    "question": request.message,
                }
            )
            payload = self._parse_llm_json(raw.content)
            intent = payload.get("intent") or self._detect_intent(profile, request.message)[0]
            return ChatResponse(
                session_id=session_id,
                business_id=profile.business_id,
                answer=payload.get("answer", "").strip(),
                suggested_followups=payload.get("suggested_followups") or self._suggest_followups(profile, intent),
                cta=profile.call_to_action,
                confidence=payload.get("confidence", "medium"),
                source_type="llm",
                intent=intent,
                memory_turns=len(history) // 2,
                used_langchain=True,
            )
        except Exception:
            return None

    def _answer_with_profile_rules(
        self,
        profile: BusinessProfile,
        request: ChatRequest,
        session_id: str,
        history: list[MemoryMessage],
    ) -> ChatResponse:
        intent, service_name, service_detail = self._detect_intent(profile, request.message)
        notes = self._business_notes(profile, request)
        tone = request.tone or profile.tone
        memory_note = self._memory_note(request.message, history)

        answer, confidence, source_type = self._build_answer(
            profile=profile,
            message=request.message,
            intent=intent,
            service_name=service_name,
            service_detail=service_detail,
            notes=notes,
            memory_note=memory_note,
        )
        answer = self._apply_tone(answer, tone, intent, profile)

        return ChatResponse(
            session_id=session_id,
            business_id=profile.business_id,
            answer=answer,
            suggested_followups=self._suggest_followups(profile, intent),
            cta=profile.call_to_action,
            confidence=confidence,
            source_type=source_type,
            intent=intent,
            memory_turns=len(history) // 2,
            used_langchain=False,
        )

    def _detect_intent(self, profile: BusinessProfile, message: str) -> tuple[IntentName, str | None, ServiceDetail | None]:
        normalized = self._normalize(message)
        if not normalized:
            return "UNKNOWN", None, None
        if self._is_out_of_scope(profile, normalized):
            return "UNKNOWN", None, None

        service_name, service_detail = self._find_service(profile, normalized)
        has_price_context = self._matches_any(normalized, PRICING_WORDS)

        if self._matches_any(normalized, INTENT_KEYWORDS["GREETING"]):
            return "GREETING", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["HELP"]):
            return "HELP", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["BOOKING_PROCESS"]):
            return "BOOKING_PROCESS", service_name, service_detail
        if service_name is not None:
            return "SERVICE_DETAIL", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["WEBSITE"]):
            return "WEBSITE", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["EMAIL"]):
            return "EMAIL", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["SERVICES"]):
            return "SERVICES", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["PROMOTION_OR_NOTES"]):
            return "PROMOTION_OR_NOTES", service_name, service_detail
        if has_price_context:
            return "PRICING", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["BOOKING"]):
            return "BOOKING", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["OPENING_HOURS"]):
            return "OPENING_HOURS", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["CONTACT"]):
            return "CONTACT", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["LOCATION"]):
            return "LOCATION", service_name, service_detail
        if self._matches_any(normalized, INTENT_KEYWORDS["BUSINESS_OVERVIEW"]):
            return "BUSINESS_OVERVIEW", service_name, service_detail
        return "UNKNOWN", service_name, service_detail

    def _build_answer(
        self,
        profile: BusinessProfile,
        message: str,
        intent: IntentName,
        service_name: str | None,
        service_detail: ServiceDetail | None,
        notes: str | None,
        memory_note: str,
    ) -> tuple[str, str, str]:
        note_sentence = self._note_sentence(notes)
        answer = ""
        confidence = "high"
        source_type = "business_profile"

        if intent == "GREETING":
            answer = (
                f"Hello! Welcome to {profile.business_name}. I can help you with services, timings, location, "
                "contact details, pricing, website, email, current offers, and appointments."
            )
        elif intent == "HELP":
            answer = (
                f"I can help you with {profile.business_name}'s services, opening hours, location, contact details, "
                "pricing information, appointment process, website, email, and current offers."
            )
        elif intent == "SERVICES":
            answer = f"{profile.business_name} offers {self._format_list(profile.services)}."
        elif intent == "SERVICE_DETAIL":
            answer, confidence, source_type = self._service_detail_answer(profile, service_name, service_detail, notes)
        elif intent == "OPENING_HOURS":
            answer = f"{profile.business_name} is open {profile.opening_hours}"
        elif intent == "LOCATION":
            answer = (
                f"{profile.business_name} is located at {profile.location}. You can visit during opening hours, "
                f"and {profile.booking_policy[0].lower() + profile.booking_policy[1:]}"
            )
        elif intent == "CONTACT":
            answer = self._contact_answer(profile)
        elif intent == "EMAIL":
            answer, confidence = self._email_answer(profile)
        elif intent == "WEBSITE":
            answer, confidence = self._website_answer(profile)
        elif intent == "PRICING":
            confidence = "medium"
            answer = f"{profile.pricing_notes}"
            if notes:
                answer += f" {note_sentence}"
                source_type = "business_profile_and_notes"
            answer += f" For an exact fee, contact {profile.business_name} or use: {profile.call_to_action.value}."
        elif intent == "BOOKING":
            answer = f"{profile.booking_policy} You can book through: {profile.call_to_action.value}."
            if notes:
                answer += f" {note_sentence}"
                source_type = "business_profile_and_notes"
        elif intent == "BOOKING_PROCESS":
            answer = self._booking_process_answer(profile)
            if notes:
                answer += f" {note_sentence}"
                source_type = "business_profile_and_notes"
        elif intent == "PROMOTION_OR_NOTES":
            if notes:
                answer = f"Today's note for {profile.business_name}: {notes}"
                source_type = "business_notes"
            else:
                answer = f"There are no special offers listed for {profile.business_name} right now."
                confidence = "medium"
        elif intent == "BUSINESS_OVERVIEW":
            answer = f"{profile.business_name} is {profile.short_description}"
        else:
            answer = (
                f"That is outside the business FAQ information I have for {profile.business_name}. "
                f"I can help with {profile.business_name}'s services, timings, location, contact details, pricing, "
                "booking process, website, email, and current offers. Could you ask about one of these?"
            )
            confidence = "low"
            source_type = "fallback"

        return self._add_memory_note(answer, memory_note), confidence, source_type

    def _service_detail_answer(
        self,
        profile: BusinessProfile,
        service_name: str | None,
        service_detail: ServiceDetail | None,
        notes: str | None,
    ) -> tuple[str, str, str]:
        if service_name is None:
            return (
                f"I can help with {profile.business_name}'s services, but I could not identify the exact service. Could you name the service?",
                "low",
                "fallback",
            )

        if service_detail is None:
            answer = f"{profile.business_name} offers {service_name}. The demo profile does not list extra details for this service."
            confidence = "medium"
        else:
            answer = f"{profile.business_name} offers {service_name}. {service_detail.description}"
            if service_detail.duration:
                answer += f" Estimated duration: {service_detail.duration}"
            if service_detail.price_note:
                answer += f" {service_detail.price_note}"
            else:
                answer += " The demo profile does not list a fixed price for this service, so the business should confirm the exact fee."
            confidence = "medium"

        source_type = "business_profile"
        if notes:
            answer += f" {self._note_sentence(notes)}"
            source_type = "business_profile_and_notes"
        return answer, confidence, source_type

    def _contact_answer(self, profile: BusinessProfile) -> str:
        parts = [f"phone at {profile.contact.phone}"]
        if profile.contact.whatsapp:
            parts.append(f"WhatsApp at {profile.contact.whatsapp}")
        return f"You can contact {profile.business_name} by {self._format_list(parts)}."

    def _email_answer(self, profile: BusinessProfile) -> tuple[str, str]:
        if profile.contact.email:
            return f"You can email {profile.business_name} at {profile.contact.email}.", "high"
        fallback = f"No email is listed for {profile.business_name} in this demo profile. You can contact them by phone or WhatsApp at {profile.contact.phone}."
        return fallback, "medium"

    def _website_answer(self, profile: BusinessProfile) -> tuple[str, str]:
        if profile.contact.website:
            return f"You can visit {profile.business_name}'s demo website at {profile.contact.website}.", "high"
        fallback = f"No website is listed for {profile.business_name} in this demo profile. You can contact them by phone or WhatsApp instead."
        return fallback, "medium"

    def _booking_process_answer(self, profile: BusinessProfile) -> str:
        if not profile.booking_process:
            return f"To book with {profile.business_name}, use: {profile.call_to_action.value}."
        steps = "\n".join(f"{index}. {step}" for index, step in enumerate(profile.booking_process, start=1))
        return f"To book with {profile.business_name}:\n{steps}"

    def _business_notes(self, profile: BusinessProfile, request: ChatRequest) -> str | None:
        notes = (request.business_notes or request.custom_business_info or profile.business_notes or "").strip()
        return notes or None

    def _note_sentence(self, notes: str | None) -> str:
        return f"Today's note: {notes}" if notes else ""

    def _suggest_followups(self, profile: BusinessProfile, intent: IntentName) -> list[str]:
        suggestions = FOLLOWUPS_BY_INTENT.get(intent, FOLLOWUPS_BY_INTENT["UNKNOWN"])
        if profile.theme_preset == "restaurant":
            suggestions = [item.replace("appointment", "reservation").replace("consultation", "order") for item in suggestions]
        if profile.theme_preset == "gym":
            suggestions = [item.replace("appointment", "trial visit").replace("consultation", "trial visit") for item in suggestions]
        if profile.theme_preset == "store":
            suggestions = [item.replace("appointment", "repair quote").replace("consultation", "repair quote") for item in suggestions]
        return list(dict.fromkeys(suggestions))[:3]

    def _find_service(self, profile: BusinessProfile, normalized_message: str) -> tuple[str | None, ServiceDetail | None]:
        candidates: dict[str, ServiceDetail | None] = {service.lower(): None for service in profile.services}
        candidates.update({name.lower(): detail for name, detail in profile.service_details.items()})

        for candidate, detail in sorted(candidates.items(), key=lambda item: len(item[0]), reverse=True):
            candidate_normalized = self._normalize(candidate)
            if candidate_normalized and candidate_normalized in normalized_message:
                return self._display_service_name(profile, candidate), detail or profile.service_details.get(candidate_normalized)

            candidate_tokens = self._tokens(candidate_normalized)
            message_tokens = self._tokens(normalized_message)
            if candidate_tokens and candidate_tokens.issubset(message_tokens):
                return self._display_service_name(profile, candidate), detail or profile.service_details.get(candidate_normalized)
            if len(candidate_tokens) >= 2 and len(candidate_tokens.intersection(message_tokens)) >= 2:
                return self._display_service_name(profile, candidate), detail or profile.service_details.get(candidate_normalized)
            if candidate_tokens.intersection(message_tokens).intersection(SERVICE_DETAIL_HINTS):
                return self._display_service_name(profile, candidate), detail or profile.service_details.get(candidate_normalized)

        return None, None

    def _display_service_name(self, profile: BusinessProfile, service_name: str) -> str:
        normalized = self._normalize(service_name)
        for service in profile.services:
            if self._normalize(service) == normalized:
                return service
        for detail_name in profile.service_details:
            if self._normalize(detail_name) == normalized:
                return detail_name
        return service_name

    def _apply_tone(self, answer: str, tone: str, intent: IntentName, profile: BusinessProfile) -> str:
        if tone == "friendly":
            if answer.startswith("Hello!"):
                return answer
            return f"Of course! {answer}"
        if tone == "concise":
            if intent == "SERVICES":
                return f"Services include {self._format_list(profile.services)}."
            if intent == "GREETING":
                return f"Hello! I can help with services, hours, location, pricing, contact, booking, website, and email."
            if intent == "HELP":
                return "I can help with services, hours, location, contact, pricing, booking, website, email, and offers."
            first_line = answer.split("\n", maxsplit=1)[0]
            first_sentence = first_line.split(". ", maxsplit=1)[0]
            return first_sentence if first_sentence.endswith(".") else f"{first_sentence}."
        if tone in {"premium", "luxury"}:
            return f"Certainly. {answer}"
        if tone in {"energetic", "supportive"}:
            return f"Absolutely. {answer}"
        return answer

    def _is_out_of_scope(self, profile: BusinessProfile, normalized_message: str) -> bool:
        if not self._matches_any(normalized_message, OUT_OF_SCOPE_KEYWORDS):
            return False

        if self._matches_any(
            normalized_message,
            (
                "bitcoin",
                "crypto",
                "forex",
                "stock market",
                "weather",
                "news",
                "president",
                "prime minister",
                "election",
                "politics",
                "football",
                "cricket",
                "movie",
                "recipe",
                "python code",
                "write code",
                "programming",
                "homework",
                "essay",
                "poem",
                "joke",
                "capital of",
                "history of",
            ),
        ):
            return True

        return not self._has_business_context(profile, normalized_message)

    def _has_business_context(self, profile: BusinessProfile, normalized_message: str) -> bool:
        profile_terms = [profile.business_name, profile.business_type, *profile.services]
        profile_keywords = tuple(
            term
            for item in profile_terms
            for term in {self._normalize(item), *self._tokens(self._normalize(item))}
            if term
        )
        return self._matches_any(normalized_message, BUSINESS_CONTEXT_KEYWORDS + profile_keywords)

    def _is_grounded_llm_answer(
        self,
        base_answer: str,
        llm_answer: str,
        profile: BusinessProfile,
        intent: IntentName,
    ) -> bool:
        normalized_base = self._normalize(base_answer)
        normalized_llm = self._normalize(llm_answer)
        if not normalized_llm:
            return False
        if len(llm_answer) > max(900, len(base_answer) * 2):
            return False
        if self._introduces_new_markers(base_answer, llm_answer):
            return False
        if intent == "SERVICES" and not self._includes_all_profile_services(profile, normalized_llm):
            return False
        if intent == "LOCATION" and self._normalize(profile.location) not in normalized_llm:
            return False
        if intent == "EMAIL" and profile.contact.email and profile.contact.email.lower() not in llm_answer.lower():
            return False
        if intent == "WEBSITE" and profile.contact.website and profile.contact.website.lower() not in llm_answer.lower():
            return False
        if intent in {"CONTACT", "BOOKING", "BOOKING_PROCESS"} and profile.contact.phone not in llm_answer:
            return False

        base_tokens = self._tokens(normalized_base)
        llm_tokens = self._tokens(normalized_llm)
        if not base_tokens:
            return False
        overlap_ratio = len(base_tokens.intersection(llm_tokens)) / len(base_tokens)
        return overlap_ratio >= 0.35

    def _introduces_new_markers(self, base_answer: str, llm_answer: str) -> bool:
        marker_pattern = r"(?:https?://\S+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\+?\d[\d\s().-]{5,}\d|(?:PKR|Rs\.?)\s*[\d,]+)"
        base_markers = {marker.strip(".,)") for marker in re.findall(marker_pattern, base_answer, flags=re.IGNORECASE)}
        llm_markers = {marker.strip(".,)") for marker in re.findall(marker_pattern, llm_answer, flags=re.IGNORECASE)}
        return not llm_markers.issubset(base_markers)

    def _includes_all_profile_services(self, profile: BusinessProfile, normalized_answer: str) -> bool:
        for service in profile.services:
            normalized_service = self._normalize(service)
            if normalized_service and normalized_service not in normalized_answer:
                return False
        return True

    def _matches_any(self, normalized_message: str, keywords: tuple[str, ...]) -> bool:
        return any(self._contains_keyword(normalized_message, keyword) for keyword in keywords)

    def _normalize(self, message: str) -> str:
        return " ".join(message.lower().replace("?", " ").strip().split())

    def _contains_keyword(self, normalized_message: str, keyword: str) -> bool:
        escaped = re.escape(keyword.lower())
        if " " in keyword:
            return escaped.replace("\\ ", " ") in normalized_message
        return bool(re.search(rf"\b{escaped}\b", normalized_message))

    def _tokens(self, normalized_message: str) -> set[str]:
        return {
            token
            for token in re.findall(r"[a-z0-9]+", normalized_message)
            if token not in STOP_WORDS and len(token) > 1
        }

    def _format_list(self, items: list[str]) -> str:
        if not items:
            return "profile-specific services"
        if len(items) == 1:
            return items[0]
        if len(items) == 2:
            return f"{items[0]} and {items[1]}"
        return ", ".join(items[:-1]) + f", and {items[-1]}"

    def _memory_note(self, message: str, history: list[MemoryMessage]) -> str:
        if not history:
            return ""
        if re.search(r"\b(that|those|it|they|there|same|again)\b", message.lower()):
            last_user = next((item.content for item in reversed(history) if item.role == "user"), "")
            if last_user:
                return f"Following up on your earlier question about \"{last_user[:80]}\","
        return ""

    def _add_memory_note(self, answer: str, memory_note: str) -> str:
        if not memory_note:
            return answer
        return f"{memory_note} {answer}"

    def _history_to_text(self, history: list[MemoryMessage]) -> str:
        if not history:
            return "No prior messages in this session."
        return "\n".join(f"{item.role}: {item.content}" for item in history[-8:])

    def _parse_llm_json(self, content: str) -> dict:
        cleaned = content.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?", "", cleaned).strip()
            cleaned = re.sub(r"```$", "", cleaned).strip()
        if not cleaned.startswith("{"):
            match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
            if match:
                cleaned = match.group(0)
        return json.loads(cleaned)
