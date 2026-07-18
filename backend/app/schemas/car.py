from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


# Shared properties
class CarBase(BaseModel):
    vin: Optional[str] = Field(
        None,
        pattern="^[A-HJ-NPR-Z0-9]{17}$",
        description="17-character vehicle identification number",
    )
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = Field(None, ge=1886, le=datetime.now().year + 2)
    price: Optional[Decimal] = Field(None, ge=0)
    mileage: Optional[int] = Field(None, ge=0)
    color: Optional[str] = None
    status: Optional[str] = Field(
        default="available", pattern="^(available|reserved|sold)$"
    )
    category: Optional[str] = None
    quantity: Optional[int] = Field(None, ge=0)


# Properties to receive via API on creation
class CarCreate(CarBase):
    vin: str = Field(..., pattern="^[A-HJ-NPR-Z0-9]{17}$")
    make: str
    model: str
    year: int = Field(..., ge=1886, le=datetime.now().year + 2)
    price: Decimal = Field(..., ge=0)
    mileage: int = Field(..., ge=0)
    color: str
    category: str
    quantity: int = Field(default=1, ge=0)


# Properties to receive via API on update
class CarUpdate(CarBase):
    pass


class CarInDBBase(CarBase):
    id: int
    created_at: datetime
    updated_at: datetime
    created_by_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


# Additional properties to return via API
class Car(CarInDBBase):
    pass
