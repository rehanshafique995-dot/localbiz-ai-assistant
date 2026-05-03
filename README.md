# LocalBiz AI Assistant

AI-powered FAQ chatbot for local businesses with memory, branding, and live response feel.

LocalBiz AI Assistant is a Phase 1 full-stack AI engineering project built as a portfolio-ready mini-SaaS demo. A business owner can select a local business profile, tune tone/language/theme settings, and launch a branded FAQ chatbot that answers customer questions from structured business context.

## Current Demo Preview

![Mobile hero with hamburger menu](docs/screenshots/01-mobile-hero-menu.png)

![Messenger-style chat service response](docs/screenshots/02-chat-services-mobile.png)

## What It Demonstrates

- FastAPI backend with clean service boundaries
- Pydantic v2 request/response schemas
- Local Ollama LLM path using `gemma3:270m`
- LangChain prompt orchestration path with optional OpenAI model support
- Session-based conversation memory
- Structured chat responses with answer, follow-ups, CTA, confidence, and source type
- Intent-aware mock FAQ engine as a reliable fallback
- Email, website, pricing, service-detail, booking-process, and business-notes handling
- Tone-aware mock responses for professional, friendly, and concise modes
- React/Vite frontend with business profile selection and branded themes
- Premium SaaS-style landing/demo UI with responsive hamburger navigation
- Professional initial loading screen aligned with the chatbot product experience
- Fixed-height messenger-style chat panel with internal auto-scroll
- Text business note input for temporary business knowledge
- Pseudo-streaming response animation
- Conversation export
- Future-ready PDF knowledge upload placeholder

## Demo Businesses

- Royal Dental Clinic
- Urban Bite Restaurant
- GlowUp Salon
- FitCore Gym
- SmartFix Electronics Store

Each profile includes services, hours, location, contact details, pricing notes, policies, tone, language, theme preset, and CTA.

## Project Structure

```text
backend/
  app/
    api/              FastAPI routes
    core/             settings and environment config
    data/             demo business profiles
    models/           Pydantic v2 schemas
    services/         profile, memory, and chat orchestration
frontend/
  src/
    api/              API client
    components/       React UI components
    data/             themes and fallback profiles
docs/
  demo-walkthrough.md
  screenshot-checklist.md
```

## Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs will be available at:

```text
http://127.0.0.1:8000/docs
```

## Frontend Setup

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

If PowerShell blocks `npm.ps1`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

Open:

```text
http://127.0.0.1:5173
```

If another local app is already using port `5173`, run:

```powershell
npm.cmd run dev -- --port 5174
```

## API Contract

Example chat request:

```json
{
  "business_id": "royal_dental_clinic",
  "message": "Do I need an appointment?",
  "session_id": "demo_session_001",
  "tone": "professional",
  "language": "English",
  "custom_business_info": "Today only: free consultation for first-time patients.",
  "business_notes": "Today only: free consultation for first-time patients.",
  "use_mock": false
}
```

Example chat response:

```json
{
  "session_id": "demo_session_001",
  "business_id": "royal_dental_clinic",
  "answer": "Yes. You can use this option: Book Appointment - Call or WhatsApp +92-300-0000000.",
  "suggested_followups": [
    "What dental services are available?",
    "Where is the clinic located?",
    "How much does a consultation cost?"
  ],
  "cta": {
    "label": "Book Appointment",
    "type": "booking",
    "value": "Call or WhatsApp +92-300-0000000"
  },
  "confidence": "high",
  "source_type": "llm",
  "intent": "SERVICES",
  "memory_turns": 1,
  "used_langchain": false
}
```

## Smoke Test

Run the backend FAQ acceptance checks:

```powershell
cd backend
.\.venv\Scripts\python.exe scripts\smoke_chat.py
```

The smoke script covers greeting, help, services, service-specific pricing, booking process, website, email, pricing wording such as `pricings`, contact, location, unknown fallback, and FitCore Gym business switching.

Run the Ollama guardrail checks:

```powershell
cd backend
.\.venv\Scripts\python.exe scripts\smoke_ollama_guardrails.py
```

This verifies that local LLM responses preserve business-profile facts and that unrelated questions such as Bitcoin prices or code-writing requests are handled as out-of-scope business FAQ questions.

## Local Ollama Mode

The app is configured to use a local Ollama model by default:

```text
LLM_PROVIDER=ollama
LLM_MODEL=gemma3:270m
OLLAMA_BASE_URL=http://127.0.0.1:11434
```

The frontend currently sends `"use_mock": false`, so chat requests try the local Ollama path first. The backend still builds a deterministic business-profile answer first, then lets Ollama lightly polish in-scope answers. If Ollama is unavailable, returns invalid JSON, changes the detected intent, drops required facts, invents prices/contact details, or receives an out-of-scope question, the backend falls back to the deterministic business-profile rules so the demo stays reliable.

You can confirm Ollama is available with:

```powershell
Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:11434/api/tags"
```

## Mock Mode

Mock mode is still available for deterministic testing and smoke checks. Send chat requests with:

```json
{
  "use_mock": true
}
```

## Optional OpenAI/LangChain Mode

To use the LangChain/OpenAI branch:

1. Add `OPENAI_API_KEY` to `backend/.env`.
2. Set `LLM_PROVIDER=openai`.
3. Set `LLM_MODEL` to the OpenAI model you want to use.
4. Send chat requests with `"use_mock": false`.

## Portfolio Demo Flow

1. Start the backend and frontend.
2. Show the professional loading screen and premium SaaS hero.
3. On mobile width, open the hamburger menu to show responsive navigation.
4. Select Royal Dental Clinic.
5. Ask: `What services do you offer?`
6. Ask a follow-up: `Do I need an appointment for that?`
7. Switch to Urban Bite Restaurant and ask: `Do you offer delivery?`
8. Change the theme and tone.
9. Export the conversation.
10. Show the FastAPI docs and structured response schema.

## Roadmap

- PDF/text knowledge upload
- Admin profile editor
- Persisted session storage
- Live streaming endpoint
- Hosted demo deployment
- Expanded Loom walkthrough and deployment screenshots

## Phase 1 Boundaries

This project intentionally avoids LangGraph, multi-agent workflows, enterprise RAG, authentication, payments, Kubernetes, Kafka, and other infrastructure that would distract from the portfolio MVP.
