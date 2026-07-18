from app.core.config import settings


def test_create_car_by_admin(client, admin_token_headers):
    """Test admin can add a vehicle to the inventory."""
    car_data = {
        "vin": "1HGCR2F8XJA000001",
        "make": "Honda",
        "model": "Accord",
        "year": 2018,
        "price": 22500.00,
        "mileage": 35000,
        "color": "Silver",
        "status": "available",
        "category": "Sedan",
        "quantity": 3,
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
    assert json_data["category"] == "Sedan"
    assert json_data["quantity"] == 3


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
        "category": "Sedan",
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
        "category": "Sedan",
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
    """Test reading inventory with filters and search."""
    # Seed cars as admin
    car1 = {
        "vin": "1HGCR2F8XJA000010",
        "make": "Ford",
        "model": "Mustang",
        "year": 2019,
        "price": 32000.00,
        "mileage": 12000,
        "color": "Red",
        "category": "Coupe",
    }
    car2 = {
        "vin": "1HGCR2F8XJA000020",
        "make": "Chevrolet",
        "model": "Camaro",
        "year": 2021,
        "price": 38000.00,
        "mileage": 8000,
        "color": "Black",
        "category": "Coupe",
    }
    car3 = {
        "vin": "1HGCR2F8XJA000030",
        "make": "Toyota",
        "model": "RAV4",
        "year": 2022,
        "price": 29000.00,
        "mileage": 5000,
        "color": "White",
        "category": "SUV",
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
    client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car3,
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

    # Test filtering by category
    response_cat = client.get(
        f"{settings.API_V1_STR}/cars/?category=SUV",
        headers=sales_token_headers,
    )
    assert response_cat.status_code == 200
    assert len(response_cat.json()) == 1
    assert response_cat.json()[0]["model"] == "RAV4"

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
        "vin": "1HGCR2F8XJA000031",
        "make": "Honda",
        "model": "Civic",
        "year": 2017,
        "price": 18000.00,
        "mileage": 50000,
        "color": "Gray",
        "category": "Sedan",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Update car
    update_data = {"price": 17500.00, "status": "sold", "quantity": 0}
    response = client.put(
        f"{settings.API_V1_STR}/cars/{car_id}",
        json=update_data,
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["price"] == "17500.00"
    assert json_data["status"] == "sold"
    assert json_data["quantity"] == 0


def test_update_car_as_salesperson_forbidden(
    client, admin_token_headers, sales_token_headers
):
    """Test salesperson is forbidden to update vehicle details."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000032",
        "make": "Honda",
        "model": "Civic",
        "year": 2017,
        "price": 18000.00,
        "mileage": 50000,
        "color": "Gray",
        "category": "Sedan",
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
        "category": "Sedan",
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
        "category": "SUV",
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


def test_purchase_car_flow(client, admin_token_headers, sales_token_headers):
    """Test purchasing a vehicle: quantity decrements, sets status to 'sold'

    when quantity reaches 0.
    """
    # Create car with quantity = 2 as admin
    car_data = {
        "vin": "1HGCR2F8XJA000099",
        "make": "Tesla",
        "model": "Model 3",
        "year": 2021,
        "price": 45000.00,
        "mileage": 10000,
        "color": "Red",
        "category": "Sedan",
        "quantity": 2,
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Purchase 1 (successful)
    purchase1 = client.post(
        f"{settings.API_V1_STR}/cars/{car_id}/purchase",
        headers=sales_token_headers,
    )
    assert purchase1.status_code == 200
    assert purchase1.json()["quantity"] == 1
    assert purchase1.json()["status"] == "available"

    # Purchase 2 (successful, quantity reaches 0, status becomes sold)
    purchase2 = client.post(
        f"{settings.API_V1_STR}/cars/{car_id}/purchase",
        headers=sales_token_headers,
    )
    assert purchase2.status_code == 200
    assert purchase2.json()["quantity"] == 0
    assert purchase2.json()["status"] == "sold"

    # Purchase 3 (fails due to out of stock)
    purchase3 = client.post(
        f"{settings.API_V1_STR}/cars/{car_id}/purchase",
        headers=sales_token_headers,
    )
    assert purchase3.status_code == 400
    assert "out of stock" in purchase3.json()["detail"].lower()


def test_restock_car_success(client, admin_token_headers):
    """Test admin can restock a vehicle and reset its status from 'sold' to

    'available'.
    """
    # Create a sold car (quantity = 0) as admin
    car_data = {
        "vin": "1HGCR2F8XJA000777",
        "make": "Ford",
        "model": "Explorer",
        "year": 2020,
        "price": 28000.00,
        "mileage": 30000,
        "color": "Blue",
        "status": "sold",
        "category": "SUV",
        "quantity": 0,
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]
    assert create_response.json()["status"] == "sold"
    assert create_response.json()["quantity"] == 0

    # Restock (successful)
    response = client.post(
        f"{settings.API_V1_STR}/cars/{car_id}/restock?quantity=5",
        headers=admin_token_headers,
    )
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["quantity"] == 5
    assert json_data["status"] == "available"


def test_restock_car_salesperson_forbidden(
    client, admin_token_headers, sales_token_headers
):
    """Test salesperson is forbidden to restock vehicles."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000778",
        "make": "Ford",
        "model": "Explorer",
        "year": 2020,
        "price": 28000.00,
        "mileage": 30000,
        "color": "Blue",
        "status": "sold",
        "category": "SUV",
        "quantity": 0,
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Try restocking as salesperson
    response = client.post(
        f"{settings.API_V1_STR}/cars/{car_id}/restock?quantity=5",
        headers=sales_token_headers,
    )
    assert response.status_code == 403


def test_restock_car_validation_error(client, admin_token_headers):
    """Test restocking validation constraints (e.g. quantity < 1)."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000779",
        "make": "Ford",
        "model": "Explorer",
        "year": 2020,
        "price": 28000.00,
        "mileage": 30000,
        "color": "Blue",
        "status": "sold",
        "category": "SUV",
        "quantity": 0,
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Restock with invalid quantity (e.g. 0) -> should fail validation (returns 422)
    response = client.post(
        f"{settings.API_V1_STR}/cars/{car_id}/restock?quantity=0",
        headers=admin_token_headers,
    )
    assert response.status_code == 422
