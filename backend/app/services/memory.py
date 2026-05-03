from __future__ import annotations

from collections import defaultdict

from app.models.schemas import MemoryMessage


class ConversationMemoryStore:
    """Simple in-memory session store for Phase 1 demo conversations."""

    def __init__(self, max_messages: int = 12) -> None:
        self._sessions: dict[str, list[MemoryMessage]] = defaultdict(list)
        self._max_messages = max_messages

    def get_history(self, session_id: str) -> list[MemoryMessage]:
        return list(self._sessions[session_id])

    def append_turn(self, session_id: str, user_message: str, assistant_message: str) -> None:
        self._sessions[session_id].append(MemoryMessage(role="user", content=user_message))
        self._sessions[session_id].append(MemoryMessage(role="assistant", content=assistant_message))
        self._sessions[session_id] = self._sessions[session_id][-self._max_messages :]

    def reset(self, session_id: str) -> None:
        self._sessions.pop(session_id, None)
