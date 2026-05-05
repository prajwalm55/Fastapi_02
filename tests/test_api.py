import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    data = r.json()
    assert "docs" in data
    assert data["openapi"] == "/openapi.json"


def test_openapi_available(client):
    r = client.get("/openapi.json")
    assert r.status_code == 200
    assert "openapi" in r.json()


def test_register_login_me_feed(client):
    email = f"user_{uuid.uuid4().hex[:10]}@example.com"
    password = "StrongPass123!"

    reg = client.post("/auth/register", json={"email": email, "password": password})
    assert reg.status_code == 201, reg.text

    login = client.post(
        "/auth/jwt/login",
        data={"username": email, "password": password},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    assert login.status_code == 200, login.text
    token = login.json()["access_token"]

    me = client.get("/users/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200, me.text
    assert me.json()["email"] == email

    feed = client.get("/feed", headers={"Authorization": f"Bearer {token}"})
    assert feed.status_code == 200, feed.text
    assert feed.json()["posts"] == []
