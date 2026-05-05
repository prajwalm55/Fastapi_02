"""Pytest setup: use SQLite + test secrets so the suite runs without Postgres."""

import os

# Must be set before `app` (and `app.db`) are imported — load_dotenv will not override these.
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./.pytest_app.sqlite"
os.environ.setdefault("JWT_SECRET", "test-jwt-secret-pytest-must-be-at-least-32b")
