from app.core.config import settings


def test_create_car_by_admin(client, admin_token_headers):
    """Test admin can add a vehicle to the inventory."""
    car_data = {
        "vin": "1HGCR2F8XJA000001",  # 17 alpha-numeric
        "make": "Honda",
        "model": "Accord",
        "year": 2018,
        "price": 22500.00,
        "mileage": 35000,
        "color": "Silver",
        "status": "available",
    }
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["vin"] == car_data["vin"]
    assert json_data["make"] == "Honda"


def test_create_car_by_salesperson_forbidden(client, sales_token_headers):
    """Test salesperson is forbidden to add vehicles."""
    car_data = {
        "vin": "1HGCR2F8XJA000001",
        "make": "Honda",
        "model": "Accord",
        "year": 2018,
        "price": 22500.00,
        "mileage": 35000,
        "color": "Silver",
        "status": "available",
    }
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_create_car_duplicate_vin(client, admin_token_headers, db):
    """Test creating a car with an existing VIN returns 400."""
    car_data = {
        "vin": "1HGCR2F8XJA000002",
        "make": "Toyota",
        "model": "Camry",
        "year": 2020,
        "price": 24000.00,
        "mileage": 15000,
        "color": "Blue",
    }
    # Create the first one
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    assert response.status_code == 200

    # Try creating again with duplicate VIN
    response2 = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    assert response2.status_code == 400
    assert "already exists" in response2.json()["detail"]


def test_read_cars_filtered(client, admin_token_headers, sales_token_headers):
    """Test reading inventory with filters and search (accessible by

    salesperson).
    """
    # Seed cars as admin
    car1 = {
        "vin": "1HGCR2F8XJA000010",
        "make": "Ford",
        "model": "Mustang",
        "year": 2019,
        "price": 32000.00,
        "mileage": 12000,
        "color": "Red",
    }
    car2 = {
        "vin": "1HGCR2F8XJA000020",
        "make": "Chevrolet",
        "model": "Camaro",
        "year": 2021,
        "price": 38000.00,
        "mileage": 8000,
        "color": "Black",
    }
    client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car1,
        headers=admin_token_headers,
    )
    client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car2,
        headers=admin_token_headers,
    )

    # Test filtering by make
    response = client.get(
        f"{settings.API_V1_STR}/cars/?make=Ford",
        headers=sales_token_headers,
    )
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["model"] == "Mustang"

    # Test filtering by search term (case-insensitive check on Camaro)
    response_search = client.get(
        f"{settings.API_V1_STR}/cars/?search=black",
        headers=sales_token_headers,
    )
    assert response_search.status_code == 200
    assert len(response_search.json()) == 1
    assert response_search.json()[0]["model"] == "Camaro"


def test_update_car_as_admin(client, admin_token_headers):
    """Test admin can update details of a car."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000030",
        "make": "Honda",
        "model": "Civic",
        "year": 2017,
        "price": 18000.00,
        "mileage": 50000,
        "color": "Gray",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Update car
    update_data = {"price": 17500.00, "status": "sold"}
    response = client.put(
        f"{settings.API_V1_STR}/cars/{car_id}",
        json=update_data,
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["price"] == "17500.00"
    assert json_data["status"] == "sold"


def test_update_car_as_salesperson_forbidden(
    client, admin_token_headers, sales_token_headers
):
    """Test salesperson is forbidden to update vehicle details."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000030",
        "make": "Honda",
        "model": "Civic",
        "year": 2017,
        "price": 18000.00,
        "mileage": 50000,
        "color": "Gray",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Try updating as salesperson
    update_data = {"price": 17500.00}
    response = client.put(
        f"{settings.API_V1_STR}/cars/{car_id}",
        json=update_data,
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_delete_car_by_salesperson_forbidden(
    client, admin_token_headers, sales_token_headers
):
    """Test salesperson is forbidden to delete vehicle records."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000040",
        "make": "Nissan",
        "model": "Altima",
        "year": 2016,
        "price": 12000.00,
        "mileage": 85000,
        "color": "White",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Try deleting as salesperson
    response = client.delete(
        f"{settings.API_V1_STR}/cars/{car_id}",
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_delete_car_by_admin_success(client, admin_token_headers):
    """Test admin can delete vehicle records."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000050",
        "make": "Subaru",
        "model": "Outback",
        "year": 2020,
        "price": 27000.00,
        "mileage": 22000,
        "color": "Green",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Delete as admin
    response = client.delete(
        f"{settings.API_V1_STR}/cars/{car_id}",
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["model"] == "Outback"
