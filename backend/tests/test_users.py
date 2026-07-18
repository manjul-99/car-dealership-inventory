from app.core.config import settings


def test_register_user_success(client):
    """Test public user registration."""
    response = client.post(
        f"{settings.API_V1_STR}/users/",
        json={
            "email": "new_user@example.com",
            "password": "securepassword",
            "full_name": "New User",
        },
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["email"] == "new_user@example.com"
    assert json_data["full_name"] == "New User"
    assert json_data["role"] == "salesperson"  # Forced role
    assert json_data["is_active"] is True


def test_register_duplicate_email(client, test_sales_user):
    """Test registration fails with duplicate email."""
    response = client.post(
        f"{settings.API_V1_STR}/users/",
        json={
            "email": test_sales_user.email,
            "password": "securepassword",
            "full_name": "Duplicate User",
        },
    )
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]


def test_read_users_as_admin(client, admin_token_headers):
    """Test listing users is allowed for admins."""
    response = client.get(
        f"{settings.API_V1_STR}/users/",
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    assert len(response.json()) >= 1


def test_read_users_as_salesperson_denied(client, sales_token_headers):
    """Test listing users is forbidden for salespeople."""
    response = client.get(
        f"{settings.API_V1_STR}/users/",
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_read_user_me(client, sales_token_headers, test_sales_user):
    """Test self-profile retrieval."""
    response = client.get(
        f"{settings.API_V1_STR}/users/me",
        headers=sales_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["email"] == test_sales_user.email


def test_update_user_me_prevent_role_escalation(
    client, sales_token_headers, test_sales_user
):
    """Test self-profile update ignores role escalation attempts."""
    response = client.put(
        f"{settings.API_V1_STR}/users/me",
        headers=sales_token_headers,
        json={"full_name": "Updated Name", "role": "admin"},
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated Name"
    # Ensure role did NOT escalate to admin
    assert response.json()["role"] == "salesperson"


def test_delete_user_by_admin(
    client, admin_token_headers, test_sales_user, db
):
    """Test admin can delete another user."""
    response = client.delete(
        f"{settings.API_V1_STR}/users/{test_sales_user.id}",
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["email"] == test_sales_user.email


def test_delete_self_by_admin_denied(
    client, admin_token_headers, test_admin_user
):
    """Test admin cannot delete themselves."""
    response = client.delete(
        f"{settings.API_V1_STR}/users/{test_admin_user.id}",
        headers=admin_token_headers,
    )
    assert response.status_code == 400
    assert "Admins cannot delete themselves" in response.json()["detail"]
