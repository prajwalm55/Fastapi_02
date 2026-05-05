import os

from dotenv import load_dotenv

load_dotenv()


def _split_origins(raw: str) -> list[str]:
    return [x.strip() for x in raw.split(",") if x.strip()]


class Settings:
    """Application settings loaded from environment variables."""

    JWT_SECRET: str = os.getenv("JWT_SECRET", "change-me-in-production")

    _cors = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    CORS_ORIGINS: list[str] = _split_origins(_cors)


settings = Settings()
