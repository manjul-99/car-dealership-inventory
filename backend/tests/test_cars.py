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


def test_read_car_by_id_success(client, sales_token_headers, admin_token_headers):
    """Test retrieving details of a specific car by ID is successful."""
    # Create car as admin
    car_data = {
        "vin": "1HGCR2F8XJA000881",
        "make": "Ford",
        "model": "F-150",
        "year": 2021,
        "price": 45000.00,
        "mileage": 15000,
        "color": "Black",
        "category": "Truck",
    }
    create_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_data,
        headers=admin_token_headers,
    )
    car_id = create_response.json()["id"]

    # Read as salesperson
    response = client.get(
        f"{settings.API_V1_STR}/cars/{car_id}",
        headers=sales_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["make"] == "Ford"


def test_read_car_by_id_not_found(client, sales_token_headers):
    """Test retrieving details of a non-existent car returns 404."""
    response = client.get(
        f"{settings.API_V1_STR}/cars/999999",
        headers=sales_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Vehicle not found in inventory"


def test_update_car_not_found(client, admin_token_headers):
    """Test updating details of a non-existent car returns 404."""
    response = client.put(
        f"{settings.API_V1_STR}/cars/999999",
        json={"price": 100.00},
        headers=admin_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Vehicle not found"


def test_update_car_duplicate_vin(client, admin_token_headers):
    """Test updating a car to a VIN that already exists returns 400."""
    # Create car 1
    car1_response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json={
            "vin": "1HGCR2F8XJA000882",
            "make": "Chevrolet",
            "model": "Tahoe",
            "year": 2021,
            "price": 55000.00,
            "mileage": 12000,
            "color": "White",
            "category": "SUV",
        },
        headers=admin_token_headers,
    )
    car1_id = car1_response.json()["id"]

    # Create car 2
    client.post(
        f"{settings.API_V1_STR}/cars/",
        json={
            "vin": "1HGCR2F8XJA000883",
            "make": "Chevrolet",
            "model": "Suburban",
            "year": 2021,
            "price": 65000.00,
            "mileage": 10000,
            "color": "Black",
            "category": "SUV",
        },
        headers=admin_token_headers,
    )

    # Try to update car 1's VIN to car 2's VIN
    response = client.put(
        f"{settings.API_V1_STR}/cars/{car1_id}",
        json={"vin": "1HGCR2F8XJA000883"},
        headers=admin_token_headers,
    )
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"].lower()


def test_delete_car_not_found(client, admin_token_headers):
    """Test deleting non-existent car returns 404."""
    response = client.delete(
        f"{settings.API_V1_STR}/cars/999999",
        headers=admin_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Vehicle not found"


def test_purchase_car_not_found(client, sales_token_headers):
    """Test purchasing non-existent car returns 404."""
    response = client.post(
        f"{settings.API_V1_STR}/cars/999999/purchase",
        headers=sales_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Vehicle not found"


def test_restock_car_not_found(client, admin_token_headers):
    """Test restocking non-existent car returns 404."""
    response = client.post(
        f"{settings.API_V1_STR}/cars/999999/restock?quantity=5",
        headers=admin_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Vehicle not found"


def test_create_car_validation_errors(client, admin_token_headers):
    """Test car creation schemas enforce correct validation patterns and constraints."""
    base_car = {
        "vin": "1HGCR2F8XJA000901",
        "make": "Toyota",
        "model": "Supra",
        "year": 2022,
        "price": 50000.00,
        "mileage": 5000,
        "color": "Yellow",
        "category": "Coupe",
        "quantity": 1,
        "status": "available",
    }

    # 1. Invalid VIN (contains invalid char 'I')
    car_invalid_vin = base_car.copy()
    car_invalid_vin["vin"] = "1HGCR2F8XIA000901"  # 'I' is not allowed in VIN
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_invalid_vin,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 2. Invalid VIN length (16 chars instead of 17)
    car_short_vin = base_car.copy()
    car_short_vin["vin"] = "1HGCR2F8XJA00090"
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_short_vin,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 3. Invalid year (e.g., in the past before 1886)
    car_old_year = base_car.copy()
    car_old_year["year"] = 1885
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_old_year,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 4. Invalid year (e.g., too far in the future)
    car_future_year = base_car.copy()
    car_future_year["year"] = 2100
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_future_year,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 5. Negative price
    car_neg_price = base_car.copy()
    car_neg_price["price"] = -10.00
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_neg_price,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 6. Negative mileage
    car_neg_mileage = base_car.copy()
    car_neg_mileage["mileage"] = -100
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_neg_mileage,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 7. Negative quantity
    car_neg_quantity = base_car.copy()
    car_neg_quantity["quantity"] = -1
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_neg_quantity,
        headers=admin_token_headers,
    )
    assert response.status_code == 422

    # 8. Invalid status
    car_invalid_status = base_car.copy()
    car_invalid_status["status"] = "on-hold"  # only available, reserved, sold allowed
    response = client.post(
        f"{settings.API_V1_STR}/cars/",
        json=car_invalid_status,
        headers=admin_token_headers,
    )
    assert response.status_code == 422
