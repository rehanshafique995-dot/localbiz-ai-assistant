from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "LocalBiz AI Assistant"
    app_version: str = "0.1.0"
    api_prefix: str = "/api"
    environment: str = "development"
    frontend_origin: str = "http://localhost:5173"
    extra_cors_origins: str = Field(default="http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174")
    openai_api_key: str | None = None
    llm_provider: str = "ollama"
    llm_model: str = "gemma3:270m"
    ollama_base_url: str = "http://127.0.0.1:11434"
    llm_timeout_seconds: int = 30
    memory_max_messages: int = 12

    @property
    def cors_origins(self) -> list[str]:
        origins = [self.frontend_origin]
        origins.extend(origin.strip() for origin in self.extra_cors_origins.split(",") if origin.strip())
        return sorted(set(origins))


@lru_cache
def get_settings() -> Settings:
    return Settings()
