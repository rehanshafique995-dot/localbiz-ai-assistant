from __future__ import annotations

from app.data.business_profiles import DEMO_BUSINESS_PROFILES
from app.models.schemas import BusinessProfile, BusinessProfileSummary


class BusinessProfileNotFoundError(ValueError):
    """Raised when a requested demo business profile does not exist."""


class BusinessProfileService:
    def __init__(self, profiles: list[BusinessProfile] | None = None) -> None:
        self._profiles = {profile.business_id: profile for profile in profiles or DEMO_BUSINESS_PROFILES}

    def list_profiles(self) -> list[BusinessProfileSummary]:
        return [
            BusinessProfileSummary(
                business_id=profile.business_id,
                business_name=profile.business_name,
                business_type=profile.business_type,
                short_description=profile.short_description,
                theme_preset=profile.theme_preset,
                tone=profile.tone,
            )
            for profile in self._profiles.values()
        ]

    def get_profile(self, business_id: str) -> BusinessProfile:
        try:
            return self._profiles[business_id]
        except KeyError as exc:
            raise BusinessProfileNotFoundError(f"Unknown business_id: {business_id}") from exc
