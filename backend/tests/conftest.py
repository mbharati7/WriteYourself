import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient


# Safety checks: never run against the live database.
if (
    os.environ.get("DB_NAME") != "writeyourself_test"
    or os.environ.get("DATABASE_URL")
    or os.environ.get("DB_HOST") not in {
        "db", "localhost", "127.0.0.1"
    }
    or os.environ.get("WRITEYOURSELF_LOCAL_DEVELOPMENT") != "1"
):
    raise RuntimeError(
        "Tests require an isolated writeyourself_test database."
    )


# Prevent a database URL from being loaded from .env.
os.environ["DATABASE_URL"] = ""

from app.main import app


ORIGIN = "http://localhost:5173"


@pytest.fixture
def client():

    with TestClient(
        app,
        base_url=ORIGIN,
        headers={"Origin": ORIGIN}
    ) as test_client:

        yield test_client


@pytest.fixture
def create_account(client):

    def factory():

        client.cookies.clear()

        data = {
            "name": "Test Writer",
            "email": f"test-{uuid4().hex}@example.com",
            "password": "TestPassword@123"
        }

        registered = client.post(
            "/api/auth/register",
            json=data
        )

        assert registered.status_code == 201

        login = client.post(
            "/api/auth/login",
            json={
                "email": data["email"],
                "password": data["password"]
            }
        )

        assert login.status_code == 200

        token = login.json()["access_token"]

        return {
            "credentials": data,
            "user": registered.json(),
            "headers": {
                "Authorization": f"Bearer {token}"
            }
        }

    return factory