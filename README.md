# 🚀 TaskFlow Backend API

---

## 1. Overview

TaskFlow is a backend API for a task management system that allows users to:

- Register and authenticate securely using JWT
- Create and manage projects
- Create, update, and delete tasks within projects

The system is built with a clean and scalable architecture and is fully containerized using Docker.

### 🛠 Tech Stack

- Node.js
- Express.js
- PostgreSQL
- Docker & Docker Compose
- Jest (Integration Testing)
- JWT Authentication
- Pino Logger

---

## 2. Architecture Decisions

### 🧱 Layered Architecture

The project follows a **Controller → Service → Database** pattern:

- **Controllers** → Handle HTTP requests & responses
- **Services** → Business logic
- **DB Layer** → Raw SQL queries via `pg`

This separation improves:
- Maintainability
- Testability
- Scalability

---

### 🗄️ Database Choice

Used **PostgreSQL** because:
- Strong relational integrity
- Good support for transactions
- Industry standard for backend systems

---

### 🔐 Authentication

- JWT-based authentication
- Stateless design → no session storage
- Token contains user ID and email

---

### 🧪 Testing Strategy

- Used **Jest**
- Tests run **inside Docker container**
- Full **integration tests**

Why?
- Ensures real DB + API flow works correctly
- Simulates production-like behavior

---

### ⚖️ Tradeoffs & Decisions

| Decision | Tradeoff |
|--------|---------|
| Raw SQL instead of ORM | More control, but more verbose |
| Integration tests only | Slower than unit tests |
| No refresh tokens | Simpler auth, less secure long-term |
| No RBAC | Faster development |

---

Reason: Focus was on **core correctness + clean architecture + Dockerization**

---

## 3. Running Locally

> Assumption: You only have **Docker installed**

```bash
git clone https://github.com/AbhirajkarBajpai/taskflow-AbhirajkarBajpai.git
cd Backedn
cd taskflow

cp .env.example .env or use yours

docker compose up --build


## ✅ API will be available at:

http://localhost:3000

---

## 4. Running Migrations

If migrations do not run automatically:

```bash
docker exec -it taskflow-api npm run migrate:up
```

---

## 5. Seeding Database

If Seeding DB do not run automatically:

```bash
docker exec -it taskflow-api npm run seed
```

---

## 6. Test Credentials

You can log in immediately using:

```
Email:    test@example.com
Password: password123
```

---

## 7. Running Tests

Tests run inside the API container:

```bash
docker exec -it taskflow-api npm test
```

### ✔ Notes:

* Uses real PostgreSQL container
* No mocks (true integration testing)
* Covers auth, projects, and tasks

---

## 8. API Reference

### 🔐 Auth

#### Register

**POST** `/auth/register`

**Request**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**

```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "jwt_token"
}
```

---

#### Login

**POST** `/auth/login`

**Request**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**

```json
{
  "token": "jwt_token",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

### 📁 Projects

#### Create Project

**POST** `/projects`
Authorization: `Bearer <token>`

**Request**

```json
{
  "name": "My Project"
}
```

---

#### Get Projects

**GET** `/projects?page=1&limit=10`
Authorization: `Bearer <token>`

---

### ✅ Tasks

#### Create Task

**POST** `/projects/:projectId/tasks`
Authorization: `Bearer <token>`

**Request**

```json
{
  "title": "Task 1",
  "description": "Task details"
}
```

---

#### Update Task

**PATCH** `/tasks/:taskId`
Authorization: `Bearer <token>`

---

#### Delete Task

**DELETE** `/tasks/:taskId`
Authorization: `Bearer <token>`

---

## 9. What I'd Do With More Time

If given more time, I would improve the system in the following ways:

### 🧪 Testing Improvements

* Add unit tests with mocks for services
* Add E2E tests
* Improve test isolation (separate test DB)

### 🔐 Security Enhancements

* Implement refresh tokens
* Add rate limiting
* Add helmet & security headers

### ⚙️ Backend Enhancements

* Introduce ORM (Prisma/TypeORM) for maintainability
* Add Redis caching
* Implement role-based access control (RBAC)

### 📊 Observability

* Add structured logging with trace IDs
* Integrate monitoring tools

### 🚀 DevOps

* Add CI/CD pipeline (GitHub Actions)
* Automated testing on PRs
* Docker image optimization

### 📄 Documentation

* Add Swagger/OpenAPI documentation
* Provide Postman collection

---

## 👨‍💻 Author

Built with ❤️ by **Abhirajkar Bajpai**
