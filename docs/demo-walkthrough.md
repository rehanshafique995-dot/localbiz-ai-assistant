# Demo Walkthrough

Use this as a Loom or LinkedIn walkthrough script.

## 1. Product Setup

"This is LocalBiz AI Assistant, a configurable FAQ chatbot for local businesses. The demo supports clinics, restaurants, salons, gyms, and electronics stores."

Show:

- Professional loading screen
- Premium SaaS hero section
- Mobile hamburger menu if recording a responsive walkthrough
- Business profile selector
- Branded theme changes
- Business info card

## 2. Business-Aware Chat

Select `Royal Dental Clinic`.

Ask:

```text
What services do you offer?
```

Then ask:

```text
Do I need an appointment for that?
```

Point out:

- Session memory
- Business profile grounding
- Local Ollama `gemma3:270m` response path
- Anti-hallucination guardrails: profile answer first, Ollama polish second
- CTA response
- Suggested follow-up questions
- Messenger-style fixed chat height with internal auto-scroll
- Intent, confidence, and answer source metadata

## 3. Multi-Profile Demo

Switch to `Urban Bite Restaurant`.

Ask:

```text
Do you offer delivery?
```

Show how the chatbot changes context, tone, CTA, and theme for the selected business.

## 4. Engineering View

Open FastAPI docs:

```text
http://127.0.0.1:8000/docs
```

Show:

- `/api/businesses`
- `/api/chat`
- structured `ChatResponse`
- `/api/knowledge/pdf-placeholder`
- `source_type: "llm"` when Ollama answers
- deterministic mock fallback with `use_mock: true`
- out-of-scope fallback for unrelated questions such as market prices, code writing, politics, or general trivia

## 5. Closing Pitch

"The MVP is intentionally scoped for Phase 1: clean React UI, FastAPI backend, Pydantic schemas, LangChain-ready orchestration, memory, and a demo path that can be shown to clients or portfolio reviewers."

## Screenshot Assets

Current captured screenshots:

```text
docs/screenshots/01-mobile-hero-menu.png
docs/screenshots/02-chat-services-mobile.png
```
