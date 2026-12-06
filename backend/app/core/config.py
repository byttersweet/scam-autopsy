import logging
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger("scam_autopsy.config")

PLACEHOLDER_KEYS = {"", "your_gemini_api_key_here", "changeme", "replace_me"}


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    APP_ENV: str = "development"
    API_RATE_LIMIT: int = 30
    AI_TIMEOUT_SECONDS: int = 20

    @property
    def allowed_origins(self) -> list[str]:
        origins = [
            origin.strip().rstrip("/")
            for origin in self.FRONTEND_ORIGIN.split(",")
            if origin.strip()
        ]
        if not origins:
            origins = ["http://localhost:5173"]
        if self.APP_ENV.lower() == "development":
            for dev_origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
                if dev_origin not in origins:
                    origins.append(dev_origin)
        return origins

    @property
    def is_gemini_configured(self) -> bool:
        return self.GEMINI_API_KEY.strip() not in PLACEHOLDER_KEYS


@lru_cache
def get_settings() -> Settings:
    return Settings()


def validate_startup_config(settings: Settings) -> list[str]:
    issues: list[str] = []
    if not settings.is_gemini_configured:
        issues.append(
            "GEMINI_API_KEY is not configured. Set a valid Gemini API key in backend/.env or environment variables."
        )
    if not settings.GEMINI_MODEL.strip():
        issues.append("GEMINI_MODEL is empty. Set GEMINI_MODEL (e.g. gemini-2.5-flash).")
    if settings.API_RATE_LIMIT <= 0:
        issues.append("API_RATE_LIMIT must be greater than 0.")
    for issue in issues:
        logger.error("Configuration issue: %s", issue)
    return issues
