import os
from functools import lru_cache
from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

load_dotenv()

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ── LLM ──────────────────────────────────────────────
    NVIDIA_API_KEY: str = ""
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"
    NVIDIA_LLM_MODEL: str = "nvidia/nemotron-3-nano-30b-a3b"

    # ── MCP ──────────────────────────────────────────────
    EXA_API_KEY: str = ""
    NOTION_API_KEY: str = ""

    # ── App ──────────────────────────────────────────────
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]
    CREW_MAX_RPM: int = 20
    MAX_CONCURRENT_SCANS: int = 3


@lru_cache
def get_settings() -> Settings:
    # Disable CrewAI telemetry for HIPAA compliance
    os.environ["OTEL_SDK_DISABLED"] = "true"
    
    settings = Settings()
    # Set NVIDIA API credentials in environment
    if settings.NVIDIA_API_KEY:
        os.environ["NVIDIA_API_KEY"] = settings.NVIDIA_API_KEY
    if settings.NVIDIA_BASE_URL:
        os.environ["NVIDIA_API_BASE"] = settings.NVIDIA_BASE_URL
    return settings