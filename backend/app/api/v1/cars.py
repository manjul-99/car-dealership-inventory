from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app import schemas
from app.api import deps
from app.crud.car import car_crud
from app.models.user import User

router = APIRouter()


@router.get("/", response_model=List[schemas.Car])
def read_cars(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    make: Optional[str] = None,
    model: Optional[str] = None,
    category: Optional[str] = None,
    min_year: Optional[int] = None,
    max_year: Optional[int] = None,
    max_price: Optional[float] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Retrieve cars with optional filtering.

    Accessible to all active users.
    """
    cars = car_crud.get_multi_filtered(
        db,
        skip=skip,
        limit=limit,
        make=make,
        model=model,
        category=category,
        min_year=min_year,
        max_year=max_year,
        max_price=max_price,
        status=status,
        search=search,
    )
    return cars


@router.get("/{car_id}", response_model=schemas.Car)
def read_car_by_id(
    car_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Retrieve details of a specific car."""
    car = car_crud.get(db, id=car_id)
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found in inventory",
        )
    return car


@router.post("/", response_model=schemas.Car)
def create_car(
    *,
    db: Session = Depends(deps.get_db),
    car_in: schemas.CarCreate,
    current_user: User = Depends(deps.get_current_active_admin),
) -> Any:
    """Add a new vehicle to the inventory.

    Requires 'admin' role.
    """
    # Check for unique VIN
    existing_car = car_crud.get_by_vin(db, vin=car_in.vin)
    if existing_car:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A vehicle with VIN '{car_in.vin}' already exists in inventory.",
        )

    return car_crud.create_with_owner(db, obj_in=car_in, owner_id=current_user.id)


@router.put("/{car_id}", response_model=schemas.Car)
def update_car(
    *,
    db: Session = Depends(deps.get_db),
    car_id: int,
    car_in: schemas.CarUpdate,
    current_user: User = Depends(deps.get_current_active_admin),
) -> Any:
    """Update details of an existing vehicle.

    Requires 'admin' role.
    """
    car = car_crud.get(db, id=car_id)
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    # Check if VIN is being modified and is unique
    if car_in.vin and car_in.vin != car.vin:
        existing_car = car_crud.get_by_vin(db, vin=car_in.vin)
        if existing_car:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"A vehicle with VIN '{car_in.vin}' already exists.",
            )

    return car_crud.update(db, db_obj=car, obj_in=car_in)


@router.delete("/{car_id}", response_model=schemas.Car)
def delete_car(
    *,
    db: Session = Depends(deps.get_db),
    car_id: int,
    current_user: User = Depends(deps.get_current_active_admin),
) -> Any:
    """Delete a vehicle from the inventory.

    Requires 'admin' role.
    """
    car = car_crud.get(db, id=car_id)
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )
    return car_crud.remove(db, id=car_id)


@router.post("/{car_id}/purchase", response_model=schemas.Car)
def purchase_car(
    *,
    db: Session = Depends(deps.get_db),
    car_id: int,
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Purchase a vehicle, decreasing quantity by 1.

    If quantity reaches 0, the status is set to 'sold'.
    """
    car = car_crud.get(db, id=car_id)
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    if car.quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot purchase: this vehicle is out of stock.",
        )

    car.quantity -= 1
    if car.quantity == 0:
        car.status = "sold"

    db.add(car)
    db.commit()
    db.refresh(car)
    return car


@router.post("/{car_id}/restock", response_model=schemas.Car)
def restock_car(
    *,
    db: Session = Depends(deps.get_db),
    car_id: int,
    quantity: int = Query(..., ge=1, description="Quantity to add to inventory"),
    current_user: User = Depends(deps.get_current_active_admin),
) -> Any:
    """Restock a vehicle, increasing its quantity.

    If quantity becomes greater than 0, its status will be reset to 'available'.
    """
    car = car_crud.get(db, id=car_id)
    if not car:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    car.quantity += quantity
    if car.quantity > 0 and car.status == "sold":
        car.status = "available"

    db.add(car)
    db.commit()
    db.refresh(car)
    return car
