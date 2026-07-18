from typing import List, Optional
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.car import Car
from app.schemas.car import CarCreate, CarUpdate


class CRUDCar(CRUDBase[Car, CarCreate, CarUpdate]):

    def get_by_vin(self, db: Session, vin: str) -> Optional[Car]:
        """Retrieve a vehicle by its unique VIN."""
        return db.query(self.model).filter(self.model.vin == vin).first()

    def create_with_owner(
        self, db: Session, *, obj_in: CarCreate, owner_id: int
    ) -> Car:
        """Create a new car record with the creator user ID."""
        obj_in_data = obj_in.model_dump()
        db_obj = self.model(**obj_in_data, created_by_id=owner_id)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_multi_filtered(
        self,
        db: Session,
        *,
        make: Optional[str] = None,
        model: Optional[str] = None,
        category: Optional[str] = None,
        min_year: Optional[int] = None,
        max_year: Optional[int] = None,
        max_price: Optional[float] = None,
        status: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Car]:
        """Retrieve vehicles with optional filters, search queries, and

        pagination.
        """
        query = db.query(self.model)

        if make:
            query = query.filter(self.model.make.ilike(f"%{make}%"))
        if model:
            query = query.filter(self.model.model.ilike(f"%{model}%"))
        if category:
            query = query.filter(self.model.category.ilike(f"%{category}%"))
        if min_year:
            query = query.filter(self.model.year >= min_year)
        if max_year:
            query = query.filter(self.model.year <= max_year)
        if max_price:
            query = query.filter(self.model.price <= max_price)
        if status:
            query = query.filter(self.model.status == status)

        if search:
            search_filter = or_(
                self.model.make.ilike(f"%{search}%"),
                self.model.model.ilike(f"%{search}%"),
                self.model.vin.ilike(f"%{search}%"),
                self.model.color.ilike(f"%{search}%"),
                self.model.category.ilike(f"%{search}%"),
            )
            query = query.filter(search_filter)

        return query.offset(skip).limit(limit).all()


car_crud = CRUDCar(Car)
