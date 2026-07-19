# Development Prompts Log

## AI Usage

AI Tool Used:
- Google AntiGravity IDE

Purpose:
- Assisted in project setup, backend implementation, frontend development, testing, and documentation.
- All generated code was reviewed, tested, and modified where necessary.

---

## Prompt 1 - Project Setup

Create a Car Dealership Inventory System using FastAPI (Python), React (Vite), SQLite/PostgreSQL, SQLAlchemy ORM, JWT authentication, and pytest. Build the project step by step using clean architecture, REST API principles, and production-quality code.

---

## Prompt 2 - Backend Setup

Set up the FastAPI backend project with folder structure, dependencies, configuration files, environment variables, database connection, and explain each generated file.

---

## Prompt 3 - Database Models

Create SQLAlchemy models for User and Vehicle, configure the database, generate migrations (or table creation), and explain the relationships and model structure.

---

## Prompt 4 - Authentication

Implement user registration, login, password hashing using bcrypt/Passlib, JWT authentication, role-based authorization, validation, and error handling.

---

## Prompt 5 - Vehicle Management

Implement CRUD operations for vehicles with proper validation and admin authorization.

---

## Prompt 6 - Search & Purchase

Implement vehicle search by make, model, category, and price. Add purchase functionality that decreases stock and prevents purchases when stock is zero.

---

## Prompt 7 - Restock & Testing

Implement vehicle restocking and write pytest tests for authentication, CRUD operations, purchasing, and authorization.

---

## Prompt 8 - React Frontend

Create the React frontend using Vite and Tailwind CSS. Configure routing, API integration, and project structure.

---

## Prompt 9 - Authentication UI

Build Login and Registration pages connected to the backend. Store JWT securely and protect private routes.

---

## Prompt 10 - Dashboard

Create a responsive dashboard displaying all vehicles with search, filtering, and purchase functionality.

---

## Prompt 11 - Admin Dashboard

Create an admin panel allowing vehicle creation, editing, deletion, and restocking with proper authorization.

---

## Prompt 12 - UI Improvements

Improve responsiveness, loading indicators, error handling, success messages, and overall user experience.

---

## Prompt 13 - Code Review

Review the entire project for security, performance, REST API best practices, folder structure, duplicate code, naming conventions, and suggest improvements before submission.

---

## Test-Driven Development (TDD) Refactoring
> I want to refactor this project to follow Test-Driven Development (TDD) as closely as possible. Analyze the existing FastAPI + React + PostgreSQL project and identify all backend features (authentication, CRUD operations, validation, business logic, etc.). For each feature:
> 
> Create comprehensive pytest test cases first (unit tests and API/integration tests where appropriate).
> If a feature is missing or fails the tests, implement the minimum code required to make the tests pass.
> Refactor the implementation while ensuring all tests continue to pass.
> Suggest logical Git commits that follow the Red → Green → Refactor workflow.
> Do not change the project's functionality unless required to satisfy the tests.
> Use FastAPI's TestClient for API testing and follow pytest best practices.
> Aim for high backend test coverage.
> At the end, provide the commands to run all tests and show the expected project structure for the tests/ directory.

---

## Documentation Generation
> Generate:
> 
> README.md
> 
> Include:
> - Project overview
> - Installation
> - Tech stack
> - Folder structure
> - Database setup
> - Environment variables
> - API endpoints
> - Testing
> - AI usage
> - Screenshots section
> 
> Also generate PROMPTS.md containing all prompts used during development.
