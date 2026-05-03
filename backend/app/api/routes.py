from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from app.core.config import get_settings
from app.models.schemas import (
    BusinessProfile,
    BusinessProfileSummary,
    ChatRequest,
    ChatResponse,
    HealthResponse,
    PdfUploadPlaceholderResponse,
)
from app.services.business_profiles import BusinessProfileNotFoundError, BusinessProfileService
from app.services.chat_service import BusinessChatService
from app.services.memory import ConversationMemoryStore

router = APIRouter()

settings = get_settings()
profile_service = BusinessProfileService()
memory_store = ConversationMemoryStore(max_messages=settings.memory_max_messages)
chat_service = BusinessChatService(settings=settings, profile_service=profile_service, memory_store=memory_store)


@router.get("/health", response_model=HealthResponse, tags=["System"])
def health_check() -> HealthResponse:
    return HealthResponse(status="ok", service=settings.app_name, version=settings.app_version)


@router.get("/businesses", response_model=list[BusinessProfileSummary], tags=["Business Profiles"])
def list_businesses() -> list[BusinessProfileSummary]:
    return profile_service.list_profiles()


@router.get("/businesses/{business_id}", response_model=BusinessProfile, tags=["Business Profiles"])
def get_business(business_id: str) -> BusinessProfile:
    try:
        return profile_service.get_profile(business_id)
    except BusinessProfileNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("/chat", response_model=ChatResponse, tags=["Chat"])
async def chat(request: ChatRequest) -> ChatResponse:
    try:
        return await chat_service.answer(request)
    except BusinessProfileNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("/sessions/{session_id}/reset", tags=["Chat"])
def reset_session(session_id: str) -> dict[str, str]:
    memory_store.reset(session_id)
    return {"status": "reset", "session_id": session_id}


@router.post(
    "/knowledge/pdf-placeholder",
    response_model=PdfUploadPlaceholderResponse,
    status_code=status.HTTP_202_ACCEPTED,
    tags=["Knowledge Base"],
)
def pdf_upload_placeholder() -> PdfUploadPlaceholderResponse:
    return PdfUploadPlaceholderResponse(
        status="planned",
        message="PDF business knowledge upload is reserved for the next iteration. The MVP uses text-based business profiles first.",
        accepted_formats=[".pdf", ".txt", ".md"],
    )
