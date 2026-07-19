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


def test_read_user_by_id_as_admin_success(
    client, admin_token_headers, test_sales_user
):
    """Test admin can retrieve a user by ID."""
    response = client.get(
        f"{settings.API_V1_STR}/users/{test_sales_user.id}",
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["email"] == test_sales_user.email


def test_read_user_by_id_as_admin_not_found(client, admin_token_headers):
    """Test retrieving non-existent user returns 404."""
    response = client.get(
        f"{settings.API_V1_STR}/users/999999",
        headers=admin_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "User not found"


def test_read_user_by_id_as_salesperson_forbidden(
    client, sales_token_headers, test_admin_user
):
    """Test salesperson cannot retrieve other users by ID."""
    response = client.get(
        f"{settings.API_V1_STR}/users/{test_admin_user.id}",
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_update_user_as_admin_success(
    client, admin_token_headers, test_sales_user
):
    """Test admin can update user properties."""
    response = client.put(
        f"{settings.API_V1_STR}/users/{test_sales_user.id}",
        headers=admin_token_headers,
        json={"full_name": "Admin Updated Name", "role": "admin"},
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Admin Updated Name"
    assert response.json()["role"] == "admin"


def test_update_user_as_admin_not_found(client, admin_token_headers):
    """Test updating non-existent user returns 404."""
    response = client.put(
        f"{settings.API_V1_STR}/users/999999",
        headers=admin_token_headers,
        json={"full_name": "Updated Name"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "User not found"


def test_update_user_as_admin_duplicate_email(
    client, admin_token_headers, test_sales_user, test_admin_user
):
    """Test admin cannot update a user's email to a duplicate email."""
    response = client.put(
        f"{settings.API_V1_STR}/users/{test_sales_user.id}",
        headers=admin_token_headers,
        json={"email": test_admin_user.email},
    )
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"].lower()


def test_update_user_as_salesperson_forbidden(
    client, sales_token_headers, test_admin_user
):
    """Test salesperson cannot update another user's details."""
    response = client.put(
        f"{settings.API_V1_STR}/users/{test_admin_user.id}",
        headers=sales_token_headers,
        json={"full_name": "Hack Attempt"},
    )
    assert response.status_code == 403


def test_delete_user_not_found(client, admin_token_headers):
    """Test deleting non-existent user returns 404."""
    response = client.delete(
        f"{settings.API_V1_STR}/users/999999",
        headers=admin_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "User not found"


def test_delete_user_as_salesperson_forbidden(
    client, sales_token_headers, test_admin_user
):
    """Test salesperson cannot delete users."""
    response = client.delete(
        f"{settings.API_V1_STR}/users/{test_admin_user.id}",
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_update_user_me_duplicate_email(
    client, sales_token_headers, test_sales_user, test_admin_user
):
    """Test profile update fails if email is already taken by another user."""
    response = client.put(
        f"{settings.API_V1_STR}/users/me",
        headers=sales_token_headers,
        json={"email": test_admin_user.email},
    )
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"].lower()
