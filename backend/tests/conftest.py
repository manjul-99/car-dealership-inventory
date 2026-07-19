import os
import sys
from typing import Generator
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Ensure backend directory is in the path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Set DATABASE_URL environment variable for testing before importing application modules
# This redirects any module-level database initialization/seeding to the testing database
import os
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")

from app.core.database import Base, get_db
from app.core.security import get_password_hash
from app.main import app
from app.models.user import User

# Use in-memory SQLite database for testing, but allow override via environment variable
SQLALCHEMY_DATABASE_URL = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")

connect_args = {}
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args=connect_args,
    poolclass=StaticPool if SQLALCHEMY_DATABASE_URL.startswith("sqlite") else None,
)
TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=engine
)


@pytest.fixture(scope="function")
def db() -> Generator:
    """Fixture to provide a clean database session for each test."""
    Base.metadata.create_all(bind=engine)
    connection = engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)

    yield session

    session.close()
    transaction.rollback()
    connection.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db) -> Generator:
    """Fixture to provide a TestClient configured with the test database."""

    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture(scope="function")
def test_admin_user(db) -> User:
    """Create a test admin user."""
    admin = User(
        email="test_admin@example.com",
        hashed_password=get_password_hash("testpassword"),
        full_name="Test Admin",
        role="admin",
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


@pytest.fixture(scope="function")
def test_sales_user(db) -> User:
    """Create a test salesperson user."""
    sales = User(
        email="test_sales@example.com",
        hashed_password=get_password_hash("testpassword"),
        full_name="Test Salesperson",
        role="salesperson",
        is_active=True,
    )
    db.add(sales)
    db.commit()
    db.refresh(sales)
    return sales


@pytest.fixture(scope="function")
def admin_token_headers(test_admin_user) -> dict:
    """Return authorization headers for test admin user."""
    from app.core.security import create_access_token

    token = create_access_token(subject=test_admin_user.id)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="function")
def sales_token_headers(test_sales_user) -> dict:
    """Return authorization headers for test salesperson user."""
    from app.core.security import create_access_token

    token = create_access_token(subject=test_sales_user.id)
    return {"Authorization": f"Bearer {token}"}
