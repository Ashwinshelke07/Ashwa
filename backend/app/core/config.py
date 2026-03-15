import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    APP_NAME: str = os.getenv("APP_NAME", "Ashwa Assistant")
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"

    # Database — defaults to local SQLite so everything works out-of-the-box
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", "sqlite:///./ashwa.db"
    )

    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-this-secret-key")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # OpenAI (optional — mock responses used if empty)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")


settings = Settings()
