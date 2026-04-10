# Repositorio1 — REST API

A production-ready REST API built with **Node.js**, **Express 5**, **Sequelize** (SQLite), and **JWT authentication**.

---

## Table of Contents

1. [Features](#features)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [Environment Variables](#environment-variables)
5. [API Reference](#api-reference)
   - [Auth](#auth)
   - [Users](#users)
   - [Products](#products)
6. [Error Handling](#error-handling)
7. [Running Tests](#running-tests)
8. [Architecture Decisions](#architecture-decisions)

---

## Features

- **JWT Authentication** — secure register / login flow; tokens expire after 24 h.
- **Role-based access control** — `admin` and `user` roles with fine-grained middleware.
- **User management** — full CRUD with soft-delete (sets `active = false`).
- **Product catalogue** — paginated, filterable (category, search, price range).
- **Input validation** — every endpoint validates its inputs via `express-validator` and returns structured errors.
- **Security headers** — `helmet` sets sensible HTTP headers by default.
- **CORS** enabled for all origins (configurable).
- **SQLite** database — zero-configuration persistence via Sequelize ORM.
- **Comprehensive test suite** — 33 tests covering happy paths, validation, and authorization.

---

## Project Structure

```
.
├── server.js              # Entry point – bootstraps DB + HTTP server
├── src/
│   ├── app.js             # Express application, middleware and route wiring
│   ├── config/
│   │   └── database.js    # Sequelize instance (SQLite)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── auth.js        # authenticate + authorize middleware
│   │   ├── validate.js    # express-validator error collector
│   │   └── errorHandler.js# Global error handler (4 args)
│   ├── models/
│   │   ├── index.js       # Model registration + syncDatabase helper
│   │   ├── User.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   └── products.js
│   └── utils/
│       └── AppError.js    # Operational error class (message + statusCode)
└── tests/
    ├── helpers.js         # Shared DB setup, teardown, user-seeding utilities
    ├── app.test.js        # Health check + 404 handler
    ├── auth.test.js       # Register / login / me
    ├── products.test.js   # Products CRUD
    └── users.test.js      # Users CRUD
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file and fill in your values
cp .env.example .env

# 3. Start the server (syncs the database automatically)
npm start
```

The API will be available at `http://localhost:3000`.

---

## Environment Variables

| Variable        | Default        | Description                       |
|-----------------|----------------|-----------------------------------|
| `PORT`          | `3000`         | HTTP port                         |
| `NODE_ENV`      | `development`  | `development` / `test` / `production` |
| `JWT_SECRET`    | —              | **Required.** Secret for signing JWTs |
| `JWT_EXPIRES_IN`| `24h`          | JWT lifespan (e.g. `1h`, `7d`)    |
| `DB_STORAGE`    | `./database.sqlite` | Path to SQLite file          |

---

## API Reference

All endpoints that require authentication expect the header:
```
Authorization: Bearer <token>
```

Successful responses always include `"status": "success"`.  
Failure responses include `"status": "fail"` or `"status": "error"`.

### Auth

#### `POST /api/auth/register`

Register a new account.

**Body**
```json
{ "name": "Alice", "email": "alice@example.com", "password": "secret123" }
```

**Response `201`**
```json
{ "status": "success", "token": "<jwt>", "data": { "user": { ... } } }
```

---

#### `POST /api/auth/login`

Authenticate an existing user.

**Body**
```json
{ "email": "alice@example.com", "password": "secret123" }
```

**Response `200`**
```json
{ "status": "success", "token": "<jwt>", "data": { "user": { ... } } }
```

---

#### `GET /api/auth/me` 🔒

Returns the authenticated user's profile.

---

### Users

All `/api/users` routes require authentication (`🔒`).

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/api/users` | admin | Paginated list of all users |
| `GET` | `/api/users/:id` | admin or own | Get a user by id |
| `PATCH` | `/api/users/:id` | admin or own | Update name / email (admin can also change role) |
| `PATCH` | `/api/users/:id/password` | own | Change password (requires current password) |
| `DELETE` | `/api/users/:id` | admin | Soft-delete (deactivate) a user |

**Pagination query params:** `?page=1&limit=20`

---

### Products

`GET` routes are public. Write routes require `admin` authentication.

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/api/products` | public | Paginated, filterable product list |
| `GET` | `/api/products/:id` | public | Get a product by id |
| `POST` | `/api/products` | admin | Create a product |
| `PATCH` | `/api/products/:id` | admin | Partially update a product |
| `DELETE` | `/api/products/:id` | admin | Soft-delete a product |

**Filter query params for `GET /api/products`:**

| Param | Type | Description |
|-------|------|-------------|
| `page` | integer ≥ 1 | Page number (default: 1) |
| `limit` | 1–100 | Page size (default: 20) |
| `category` | string | Exact category match |
| `search` | string | `LIKE` match on product name |
| `minPrice` | decimal | Minimum price filter |
| `maxPrice` | decimal | Maximum price filter |

---

## Error Handling

The API uses a centralised error handler.  All errors follow this shape:

```json
{
  "status": "fail",
  "message": "Human-readable description of the error"
}
```

Validation errors (422) return an `errors` array:
```json
{
  "status": "fail",
  "errors": [
    { "field": "email", "message": "A valid email is required." }
  ]
}
```

Common HTTP codes:

| Code | Meaning |
|------|---------|
| 200  | OK |
| 201  | Created |
| 204  | No Content (successful delete) |
| 401  | Unauthenticated |
| 403  | Forbidden (insufficient role) |
| 404  | Not Found |
| 409  | Conflict (duplicate resource) |
| 422  | Unprocessable Entity (validation failure) |
| 500  | Internal Server Error |

---

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

Tests use an in-memory SQLite database (`database.test.sqlite`) that is created and destroyed automatically per test file.

---

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Express 5** | Async error propagation without `try/catch` boilerplate in every handler |
| **Sequelize + SQLite** | Zero-configuration relational storage; swap dialect to Postgres/MySQL for production |
| **Soft-delete** | Sets `active = false` instead of `DELETE` to preserve referential integrity and audit trails |
| **defaultScope excludes password** | The password hash is excluded from every query by default; opt-in via `.scope('withPassword')` |
| **AppError class** | Separates operational errors (safe to expose) from unexpected bugs (masked in production) |
| **express-validator** | Declarative, schema-level validation that runs before controllers touch the data |
