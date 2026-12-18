from decimal import Decimal


def register_and_login(
    client,
    full_name="Test User",
    email="test@example.com",
    password="password123",
):
    register_response = client.post(
        "/auth/register",
        json={"full_name": full_name, "email": email, "password": password},
    )
    assert register_response.status_code == 201

    login_response = client.post(
        "/auth/login",
        data={"username": email, "password": password},
    )
    assert login_response.status_code == 200

    token = login_response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def create_account(client, headers):
    response = client.post("/accounts/create", headers=headers)
    assert response.status_code == 200
    return response.json()["account_number"]


def test_register_and_login(client):
    response = client.post(
        "/auth/register",
        json={
            "full_name": "Jane Doe",
            "email": "Jane@Example.com",
            "password": "password123",
        },
    )
    assert response.status_code == 201
    assert response.json()["email"] == "jane@example.com"

    # Duplicate email is rejected
    duplicate = client.post(
        "/auth/register",
        json={
            "full_name": "Jane Again",
            "email": "jane@example.com",
            "password": "password123",
        },
    )
    assert duplicate.status_code == 400

    # Login works with a different email case
    login = client.post(
        "/auth/login",
        data={"username": "JANE@example.com", "password": "password123"},
    )
    assert login.status_code == 200
    assert login.json()["token_type"] == "bearer"

    wrong = client.post(
        "/auth/login",
        data={"username": "jane@example.com", "password": "wrong-password"},
    )
    assert wrong.status_code == 401


def test_get_current_customer_profile(client):
    headers = register_and_login(client)

    response = client.get("/auth/me", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["full_name"] == "Test User"
    assert data["email"] == "test@example.com"
    assert "password_hash" not in data

    assert client.get("/auth/me").status_code == 401


def test_accounts_require_login(client):
    assert client.get("/accounts/my-accounts").status_code == 401
    assert client.post("/accounts/create").status_code == 401


def test_deposit_withdraw_and_history(client):
    headers = register_and_login(client)
    account_number = create_account(client, headers)

    accounts = client.get("/accounts/my-accounts", headers=headers).json()
    assert len(accounts) == 1
    assert accounts[0]["account_number"] == account_number
    assert Decimal(accounts[0]["balance"]) == Decimal("0.00")

    deposit = client.post(
        f"/accounts/{account_number}/deposit",
        json={"amount": "100.00"},
        headers=headers,
    )
    assert deposit.status_code == 200
    assert Decimal(deposit.json()["new_balance"]) == Decimal("100.00")

    withdraw = client.post(
        f"/accounts/{account_number}/withdraw",
        json={"amount": "40.00"},
        headers=headers,
    )
    assert withdraw.status_code == 200
    assert Decimal(withdraw.json()["new_balance"]) == Decimal("60.00")

    too_much = client.post(
        f"/accounts/{account_number}/withdraw",
        json={"amount": "1000.00"},
        headers=headers,
    )
    assert too_much.status_code == 400

    history = client.get(
        f"/accounts/{account_number}/transactions",
        headers=headers,
    )
    assert history.status_code == 200
    items = history.json()
    assert [item["type"] for item in items] == ["withdrawal", "deposit"]
    assert [item["direction"] for item in items] == ["out", "in"]


def test_transfer_between_customers(client):
    sender_headers = register_and_login(client, email="sender@example.com")
    receiver_headers = register_and_login(
        client,
        full_name="Second User",
        email="receiver@example.com",
    )

    sender_account = create_account(client, sender_headers)
    receiver_account = create_account(client, receiver_headers)

    client.post(
        f"/accounts/{sender_account}/deposit",
        json={"amount": "200.00"},
        headers=sender_headers,
    )

    transfer = client.post(
        f"/accounts/{sender_account}/transfer",
        json={"recipient_account_number": receiver_account, "amount": "75.50"},
        headers=sender_headers,
    )
    assert transfer.status_code == 200
    assert Decimal(transfer.json()["sender_balance"]) == Decimal("124.50")

    receiver_balance = client.get(
        "/accounts/my-accounts",
        headers=receiver_headers,
    ).json()[0]["balance"]
    assert Decimal(receiver_balance) == Decimal("75.50")

    # Cannot transfer more than the balance
    too_much = client.post(
        f"/accounts/{sender_account}/transfer",
        json={"recipient_account_number": receiver_account, "amount": "9999.00"},
        headers=sender_headers,
    )
    assert too_much.status_code == 400

    # Cannot transfer to the same account
    same_account = client.post(
        f"/accounts/{sender_account}/transfer",
        json={"recipient_account_number": sender_account, "amount": "1.00"},
        headers=sender_headers,
    )
    assert same_account.status_code == 400


def test_cannot_access_other_customers_account(client):
    owner_headers = register_and_login(client, email="owner@example.com")
    other_headers = register_and_login(
        client,
        full_name="Other User",
        email="other@example.com",
    )

    owner_account = create_account(client, owner_headers)

    response = client.post(
        f"/accounts/{owner_account}/deposit",
        json={"amount": "10.00"},
        headers=other_headers,
    )
    assert response.status_code == 404
