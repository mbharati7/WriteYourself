def journal_data(
    visibility="private",
    status="published"
):

    return {
        "title": "Automated Test Journal",
        "content": "Testing WriteYourself API.",
        "category": "Journal",
        "visibility": visibility,
        "status": status
    }


def test_create_journal(client, create_account):

    account = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data(),
        headers=account["headers"]
    )

    assert response.status_code == 201

    assert response.json()["title"] == (
        "Automated Test Journal"
    )

    assert response.json()["user_id"] == (
        account["user"]["id"]
    )


def test_journal_requires_authentication(client):

    response = client.post(
        "/api/journals",
        json=journal_data()
    )

    assert response.status_code == 401


def test_empty_journal_content(client, create_account):

    account = create_account()

    data = journal_data()
    data["content"] = ""

    response = client.post(
        "/api/journals",
        json=data,
        headers=account["headers"]
    )

    assert response.status_code == 422


def test_private_journal_access(client, create_account):

    owner = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data(),
        headers=owner["headers"]
    )

    assert response.status_code == 201

    journal_id = response.json()["id"]

    outsider = create_account()

    response = client.get(
        f"/api/journals/{journal_id}",
        headers=outsider["headers"]
    )

    assert response.status_code in (403, 404)


def test_public_journal_feed(client, create_account):

    owner = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data("public"),
        headers=owner["headers"]
    )

    assert response.status_code == 201

    journal_id = response.json()["id"]

    viewer = create_account()

    response = client.get(
        "/api/journals/feed",
        headers=viewer["headers"]
    )

    assert response.status_code == 200

    journal_ids = [
        journal["id"]
        for journal in response.json()
    ]

    assert journal_id in journal_ids


def test_draft_not_in_public_feed(client, create_account):

    owner = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data("public", "draft"),
        headers=owner["headers"]
    )

    assert response.status_code == 201

    journal_id = response.json()["id"]

    viewer = create_account()

    response = client.get(
        "/api/journals/feed",
        headers=viewer["headers"]
    )

    assert response.status_code == 200

    journal_ids = [
        journal["id"]
        for journal in response.json()
    ]

    assert journal_id not in journal_ids


def test_prevent_unauthorized_edit(client, create_account):

    owner = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data(),
        headers=owner["headers"]
    )

    assert response.status_code == 201

    journal_id = response.json()["id"]

    outsider = create_account()

    response = client.put(
        f"/api/journals/{journal_id}",
        json=journal_data(),
        headers=outsider["headers"]
    )

    assert response.status_code in (403, 404)


def test_prevent_unauthorized_delete(client, create_account):

    owner = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data(),
        headers=owner["headers"]
    )

    assert response.status_code == 201

    journal_id = response.json()["id"]

    outsider = create_account()

    response = client.delete(
        f"/api/journals/{journal_id}",
        headers=outsider["headers"]
    )

    assert response.status_code in (403, 404)


def test_owner_can_delete_journal(client, create_account):

    owner = create_account()

    response = client.post(
        "/api/journals",
        json=journal_data(),
        headers=owner["headers"]
    )

    assert response.status_code == 201

    journal_id = response.json()["id"]

    response = client.delete(
        f"/api/journals/{journal_id}",
        headers=owner["headers"]
    )

    assert response.status_code == 204

    response = client.get(
        f"/api/journals/{journal_id}",
        headers=owner["headers"]
    )

    assert response.status_code == 404