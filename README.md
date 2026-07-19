# Car Dealership Inventory System (Dealership OS)

A modern, full-stack vehicle inventory management application with secure authentication, roles (Admin/Salesperson), and interactive stock control logic.

---

## Tech Stack

### Backend
* **FastAPI**: Modern, fast (high-performance) web framework for building APIs.
* **PostgreSQL**: Production-grade relational database backend.
* **SQLAlchemy 2.0**: Object Relational Mapper (ORM) with clean, modern syntax.
* **Alembic**: Database migrations management.
* **Pydantic v2**: High-performance data validation and serialization.
* **PyJWT**: Secure JSON Web Token authentication.

### Frontend
* **React**: Single Page Application UI framework.
* **Vite**: Ultra-fast next-generation frontend toolchain.
* **TailwindCSS**: Utility-first CSS styling for premium aesthetics.

---

## Folder Structure

```
car-dealership-inventory/
├── backend/
│   ├── alembic/             # Database migrations
│   ├── app/
│   │   ├── api/             # API Router endpoints & dependencies
│   │   ├── core/            # Config settings, security, and DB session logic
│   │   ├── crud/            # Database operations (CRUD repositories)
│   │   ├── models/          # SQLAlchemy database models
│   │   └── schemas/         # Pydantic schemas (request/response validation)
│   ├── tests/               # Pytest suite
│   ├── .env                 # Environment variables
│   ├── alembic.ini          # Alembic configuration
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI elements
│   │   ├── context/         # Auth contexts
│   │   ├── pages/           # Dashboard and Login views
│   │   └── services/        # Axios API clients
│   ├── package.json         # Node.js dependencies
│   └── vite.config.js       # Vite configuration
└── README.md
```

---

## Installation & Setup

### Prerequisites
* Python 3.10+
* Node.js 18+
* PostgreSQL server running locally or remotely

### Backend Setup

1. **Create Virtual Environment**:
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables**:
   Create a `.env` file inside the `backend/` directory:
   ```env
   PROJECT_NAME="Car Dealership Inventory System"
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db
   SECRET_KEY=dev-secret-key-309dfjw9eufm20dfj203j
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=480
   BACKEND_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

4. **Initialize Database Tables**:
   Run the Alembic migrations to create the tables:
   ```bash
   alembic upgrade head
   ```

5. **Start Backend Server**:
   ```bash
   uvicorn app.main:app --reload
   ```
   *The server starts up and automatically seeds the default admin user:*
   * **Email**: `admin@dealership.com`
   * **Password**: `adminpassword`

---

### Frontend Setup

1. **Install Node Modules**:
   ```bash
   cd frontend
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173` to access the application.

---

## Environment Variables Reference

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/inventory_db` |
| `SECRET_KEY` | HMAC SHA256 key for signing JWTs | `dev-secret-key-...` |
| `ALGORITHM` | Algorithm used for JWT encoding | `HS256` |
| `BACKEND_CORS_ORIGINS` | Permitted origins for frontend connections | `http://localhost:5173,http://127.0.0.1:5173` |

---

## API Endpoints

### Authentication
* `POST /api/v1/auth/login` - Authenticate credentials and get access token.
* `POST /api/v1/auth/test-token` - Verify access token and get profile details.

### Users
* `POST /api/v1/users/` - Public salesperson signup.
* `GET /api/v1/users/` - Retrieve all users (Admin only).
* `GET /api/v1/users/me` - Retrieve current user profile.
* `PUT /api/v1/users/me` - Update current user profile.
* `GET /api/v1/users/{id}` - Retrieve user details by ID (Admin only).
* `PUT /api/v1/users/{id}` - Update user role or details (Admin only).
* `DELETE /api/v1/users/{id}` - Delete user (Admin only, cannot delete self).

### Cars
* `GET /api/v1/cars/` - Retrieve all vehicles with optional filters (make, category, search, price).
* `GET /api/v1/cars/{id}` - Get details of a specific vehicle.
* `POST /api/v1/cars/` - Register a new vehicle in the inventory (Admin only).
* `PUT /api/v1/cars/{id}` - Update vehicle details (Admin only).
* `DELETE /api/v1/cars/{id}` - Remove vehicle from inventory (Admin only).
* `POST /api/v1/cars/{id}/purchase` - Complete a purchase, reducing stock.
* `POST /api/v1/cars/{id}/restock` - Restock units of a vehicle (Admin only).

---

## Testing

Backend test cases are written using `pytest`. The test suite covers edge cases, Pydantic validations, permission guards, and business logic.

To run the tests:
```bash
cd backend
..\.venv\Scripts\pytest
```

---

## AI Usage

This project was successfully migrated from SQLite to PostgreSQL and refactored using Test-Driven Development (TDD) principles in collaboration with the Google DeepMind **Antigravity AI coding assistant**.

The assistant aided in:
* Rewriting environment variables and database config for PostgreSQL.
* Restructuring Alembic configuration and isolating unit tests database environments.
* Writing 18+ new tests to capture user/car boundary validations and error handling.
* Eliminating Legacy SQLAlchemy query warnings during refactoring.

---

## My AI Usage

### AI Tools Used
- Google AntiGravity IDE
- ChatGPT

### How I Used AI
AI was used as a development assistant throughout this project. Specifically, I used it to:

- Generate the initial project structure.
- Implement backend and frontend features.
- Explain concepts such as FastAPI, SQLAlchemy, JWT authentication, and database design.
- Generate and improve API endpoints.
- Assist with writing unit tests.
- Help create project documentation.
- Debug errors and understand implementation details.

### My Contributions
I reviewed, tested, and integrated all generated code into the project. I verified the functionality, made necessary modifications, fixed issues during development, and ensured the final application met the assignment requirements.

### Reflection
Using AI significantly improved my development speed and helped me understand unfamiliar technologies. It also assisted in debugging and documentation. However, I reviewed every generated solution to ensure correctness and learned the underlying concepts while building the project.

---

## Screenshots

### 1. Login Screen
![Login Screen](screenshots/login.png)

### 2. Vehicle Inventory Dashboard
![Dashboard Screen](screenshots/Dashboard.png)

### 3. Purchase & Transaction Feedback
![Purchase Screen](screenshots/Purchase.png)


