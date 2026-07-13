import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Root directory of the project
ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT_DIR / ".env"

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./student_assistant.db"
    GEMINI_API_KEY: str = "your_google_gemini_api_key_here"
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    DEFAULT_LLM_PROVIDER: str = "gemini"  # gemini, chatgpt, claude
    AI_MODEL_NAME: str = "gemini-2.5-pro"
    OPENAI_MODEL_NAME: str = "gpt-4o"
    ANTHROPIC_MODEL_NAME: str = "claude-3-5-sonnet-20241022"
    AI_EMBEDDING_MODEL: str = "text-embedding-004"
    API_PREFIX: str = "/api"
    BACKEND_PORT: int = 8000
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    SIMULATION_MODE: bool = False

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Check if simulation mode should auto-activate if no active API keys are set
if (not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_google_gemini_api_key_here") and not settings.OPENAI_API_KEY and not settings.ANTHROPIC_API_KEY:
    settings.SIMULATION_MODE = True

