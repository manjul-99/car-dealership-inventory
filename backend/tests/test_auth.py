from app.core.config import settings


def test_login_success(client, test_admin_user):
    """Test login with valid email and password returns JWT access token."""
    response = client.post(
        f"{settings.API_V1_STR}/auth/login",
        data={"username": test_admin_user.email, "password": "testpassword"},
    )
    assert response.status_code == 200
    json_data = response.json()
    assert "access_token" in json_data
    assert json_data["token_type"] == "bearer"


def test_login_invalid_credentials(client, test_admin_user):
    """Test login with incorrect password returns 400."""
    response = client.post(
        f"{settings.API_V1_STR}/auth/login",
        data={"username": test_admin_user.email, "password": "wrongpassword"},
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"


def test_login_nonexistent_user(client):
    """Test login with unregistered email returns 400."""
    response = client.post(
        f"{settings.API_V1_STR}/auth/login",
        data={"username": "no_exist@example.com", "password": "somepassword"},
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"


def test_test_token_success(client, admin_token_headers, test_admin_user):
    """Test token verification endpoint with a valid token."""
    response = client.post(
        f"{settings.API_V1_STR}/auth/test-token",
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["email"] == test_admin_user.email
    assert json_data["role"] == "admin"


def test_test_token_no_auth(client):
    """Test token verification endpoint without credentials returns 401."""
    response = client.post(f"{settings.API_V1_STR}/auth/test-token")
    assert response.status_code == 401
