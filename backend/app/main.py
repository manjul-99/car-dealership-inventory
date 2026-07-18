from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.router import api_router
from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.crud.user import user_crud
from app.schemas.user import UserCreate

# Automatically create tables for SQLite/dev database
Base.metadata.create_all(bind=engine)

# Seed a default admin user for initial access and testing
db = SessionLocal()
try:
    default_admin = user_crud.get_by_email(db, email="admin@dealership.com")
    if not default_admin:
        admin_in = UserCreate(
            email="admin@dealership.com",
            password="adminpassword",
            full_name="Default Admin",
            role="admin",
            is_active=True,
        )
        user_crud.create(db, obj_in=admin_in)
finally:
    db.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# Set all CORS enabled origins
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            str(origin).strip().rstrip("/")
            for origin in settings.BACKEND_CORS_ORIGINS
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "message": "Welcome to the Car Dealership Inventory System API",
        "docs": "/docs",
    }
