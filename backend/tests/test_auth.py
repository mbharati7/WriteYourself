def test_registration_and_login(client, create_account):

    account = create_account()

    response = client.get(
        "/api/auth/me",
        headers=account["headers"]
    )

    assert response.status_code == 200

    assert response.json()["email"] == (
        account["credentials"]["email"]
    )

    assert "password_hash" not in response.json()


def test_duplicate_registration(client, create_account):

    account = create_account()

    response = client.post(
        "/api/auth/register",
        json=account["credentials"]
    )

    assert response.status_code == 409


def test_invalid_password(client, create_account):

    account = create_account()

    response = client.post(
        "/api/auth/login",
        json={
            "email": account["credentials"]["email"],
            "password": "IncorrectPassword@123"
        }
    )

    assert response.status_code == 401


def test_missing_access_token(client):

    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_invalid_access_token(client):

    response = client.get(
        "/api/auth/me",
        headers={
            "Authorization": "Bearer invalid-token"
        }
    )

    assert response.status_code == 401


def test_refresh_token_rotation(client, create_account):

    create_account()

    old_cookie = client.cookies.get(
        "writeyourself_refresh"
    )

    assert old_cookie is not None

    response = client.post("/api/auth/refresh")

    assert response.status_code == 200

    new_cookie = client.cookies.get(
        "writeyourself_refresh"
    )

    assert new_cookie is not None
    assert new_cookie != old_cookie

    assert "access_token" in response.json()


def test_logout(client, create_account):

    create_account()

    response = client.post("/api/auth/logout")

    assert response.status_code == 204

    response = client.post("/api/auth/refresh")

    assert response.status_code == 401