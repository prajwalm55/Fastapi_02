"""Backward-compatible import path: ``uvicorn app.app:app``."""

from app.main import app

__all__ = ["app"]
