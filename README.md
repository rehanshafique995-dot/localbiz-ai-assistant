# LocalBiz AI Assistant

AI-powered FAQ chatbot demo for local businesses with profile-aware answers, branded themes, session memory, and a portfolio-ready React/FastAPI experience.

LocalBiz AI Assistant is a Phase 1 full-stack AI engineering project. It shows how a small business can configure a profile, choose a brand style, add temporary business notes, and answer common customer questions about services, timings, pricing, booking, contact details, website, email, and current offers.

## Current Project Status

The MVP is demo-ready for local portfolio presentation.

- FastAPI backend is implemented with typed Pydantic v2 schemas.
- React/Vite frontend is implemented with a polished landing/demo flow.
- Five demo business profiles are available from the backend and mirrored as frontend offline fallbacks.
- Chat supports deterministic profile-grounded answers, optional local Ollama polishing, optional OpenAI/LangChain path, and browser fallback mode.
- Session memory, reset, suggested follow-ups, CTA metadata, confidence, intent, and answer source labels are implemented.
- Portfolio support files are included: walkthrough docs, screenshot checklist, a presentation deck, and a Remotion animated video project.
- PDF upload is intentionally a placeholder endpoint for a future iteration.

## What It Demonstrates

- Clean FastAPI app structure with API, service, model, data, and config layers
- Pydantic v2 request and response validation
- Local Ollama path using `gemma3:270m` by default
- Optional LangChain/OpenAI response path
- Deterministic FAQ engine for reliable demos and smoke tests
- Guardrails that keep answers grounded in business profile facts
- Out-of-scope handling for unrelated questions
- Session-based conversation memory
- Structured chat responses with `answer`, `suggested_followups`, `cta`, `confidence`, `source_type`, `intent`, and `memory_turns`
- React/Vite UI with business selection, theme switching, tone/language controls, custom business notes, reset, and conversation export
- Offline frontend fallback when the backend is unavailable
- Responsive navigation, loading screen, demo chat panel, portfolio showcase section, feature section, setup flow, theme playground, FAQ, and final CTA
- Remotion product video source with screenshot/audio assets
- PowerPoint presentation deck for project delivery

## Demo Businesses

- Royal Dental Clinic
- Urban Bite Restaurant
- GlowUp Salon
- FitCore Gym
- SmartFix Electronics Store

Each profile includes services, service details, hours, location, contact data, website, email, pricing notes, booking policy, booking steps, FAQs, tone, language, theme preset, and CTA.

## Project Structure

```text
backend/
  app/
    api/              FastAPI routes
    core/             settings and environment config
    data/             demo business profiles
    models/           Pydantic v2 schemas
    services/         profile lookup, memory, and chat orchestration
  scripts/            backend smoke checks
frontend/
  src/
    api/              browser API client
    components/       React UI components
    data/             theme presets and offline fallback profiles
animated_video/       Remotion product video project
docs/                 demo walkthrough and screenshot checklist
Presentation/         portfolio presentation deck
how_to_run.txt        short local run commands
```

## Quick Start

Run the backend in one terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Run the frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the app:

```text
http://127.0.0.1:5173
```

FastAPI docs are available at:

```text
http://127.0.0.1:8000/docs
```

If PowerShell blocks `npm.ps1`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

If port `5173` is already in use, run:

```powershell
npm.cmd run dev -- --port 5174
```

## Environment Configuration

The backend works with defaults, so no `.env` file is required for the local MVP. You can optionally create `backend/.env` to override settings:

```text
APP_NAME=LocalBiz AI Assistant
APP_VERSION=0.1.0
API_PREFIX=/api
FRONTEND_ORIGIN=http://localhost:5173
EXTRA_CORS_ORIGINS=http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174
LLM_PROVIDER=ollama
LLM_MODEL=gemma3:270m
OLLAMA_BASE_URL=http://127.0.0.1:11434
LLM_TIMEOUT_SECONDS=30
MEMORY_MAX_MESSAGES=12
```

The frontend defaults to the backend at `http://127.0.0.1:8000`. To override it, create `frontend/.env`:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## API Endpoints

- `GET /api/health`
- `GET /api/businesses`
- `GET /api/businesses/{business_id}`
- `POST /api/chat`
- `POST /api/sessions/{session_id}/reset`
- `POST /api/knowledge/pdf-placeholder`

Example chat request:

```json
{
  "business_id": "royal_dental_clinic",
  "message": "Do I need an appointment?",
  "session_id": "demo_session_001",
  "tone": "professional",
  "language": "English",
  "business_notes": "Today only: free consultation for first-time patients.",
  "custom_business_info": "Today only: free consultation for first-time patients.",
  "use_mock": false
}
```

Example chat response:

```json
{
  "session_id": "demo_session_001",
  "business_id": "royal_dental_clinic",
  "answer": "Appointments are recommended before visiting, but walk-in patients are accepted when slots are available. You can book through: Call +92-300-0000000.",
  "suggested_followups": [
    "What is the booking process?",
    "Where are you located?",
    "What are your opening hours?"
  ],
  "cta": {
    "label": "Book Appointment",
    "type": "booking",
    "value": "Call +92-300-0000000"
  },
  "confidence": "high",
  "source_type": "business_profile",
  "intent": "BOOKING",
  "memory_turns": 0,
  "used_langchain": false
}
```

## AI Modes

### Default Ollama Mode

The app is configured for local Ollama by default:

```text
LLM_PROVIDER=ollama
LLM_MODEL=gemma3:270m
OLLAMA_BASE_URL=http://127.0.0.1:11434
```

The frontend sends `"use_mock": false`, so the backend first builds a deterministic profile-grounded answer, then asks Ollama to lightly polish in-scope answers. If Ollama is unavailable, returns invalid JSON, changes the intent, drops required facts, invents contact/pricing details, or receives an out-of-scope question, the backend falls back to deterministic business-profile rules.

Check Ollama availability with:

```powershell
Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:11434/api/tags"
```

### Mock Mode

Mock mode is available for deterministic testing:

```json
{
  "use_mock": true
}
```

### Optional OpenAI/LangChain Mode

To use the OpenAI branch:

1. Add `OPENAI_API_KEY` to `backend/.env`.
2. Set `LLM_PROVIDER=openai`.
3. Set `LLM_MODEL` to the OpenAI model you want to use.
4. Send chat requests with `"use_mock": false`.

## Smoke Tests

Run the deterministic backend FAQ checks:

```powershell
cd backend
.\.venv\Scripts\python.exe scripts\smoke_chat.py
```

Run the Ollama/guardrail checks:

```powershell
cd backend
.\.venv\Scripts\python.exe scripts\smoke_ollama_guardrails.py
```

The smoke checks cover health, greetings, help, services, service-specific pricing, booking process, website, email, contact, location, unknown fallback, business switching, local LLM grounding, and out-of-scope protection.

## Frontend Demo Flow

1. Start the backend and frontend.
2. Show the loading screen and hero section.
3. Select a business profile from the industry tabs.
4. Ask `What services do you offer?`
5. Ask `Do I need an appointment for that?` to show session memory behavior.
6. Switch to `Urban Bite Restaurant` and ask `Do you offer delivery?`
7. Change the theme, tone, and language controls.
8. Add a temporary business note such as `Today only: free consultation for first-time customers.`
9. Export the conversation JSON.
10. Open FastAPI docs and show the structured `/api/chat` schema.

## Portfolio Assets

- Walkthrough script: `docs/demo-walkthrough.md`
- Screenshot checklist: `docs/screenshot-checklist.md`
- Presentation deck: `Presentation/localbiz_ai_assistant_viewer_facing_presentation.pptx`
- Animated video source: `animated_video/`

The README no longer embeds screenshot images because the `docs/screenshots/` assets are not currently committed in this project folder. Use the checklist in `docs/screenshot-checklist.md` when capturing new screenshots.

## Animated Video

The Remotion project lives in `animated_video/`.

```powershell
cd animated_video
npm install
npm run dev
```

Render commands:

```powershell
npm run render
npm run render:square
```

## Roadmap

- Real PDF/text knowledge upload instead of the placeholder endpoint
- Admin profile editor
- Persisted session storage
- True streaming response endpoint
- Hosted demo deployment
- Fresh committed screenshot set under `docs/screenshots/`
- Expanded walkthrough video export from the Remotion project

## Phase 1 Boundaries

This project intentionally avoids authentication, payments, production databases, enterprise RAG, LangGraph, multi-agent workflows, Kubernetes, Kafka, and other infrastructure that would distract from the Phase 1 MVP. The current goal is a reliable, inspectable, portfolio-ready local business chatbot demo.
