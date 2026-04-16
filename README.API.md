# Task Manager API Documentation

This document provides detailed API documentation for the Task Manager backend.

## Base URL

- Local: `http://localhost:5000`

## Authentication

Protected routes require a JWT in the `Authorization` header:

```http
Authorization: Bearer <your_jwt_token>
```

JWT is returned from:

- `POST /api/auth/register`
- `POST /api/auth/login`

---

## Response Format

Most responses use this structure:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

Error format:

```json
{
  "success": false,
  "message": "Error message"
}
```

---

## Health

### GET /health

Checks server status.

#### Response `200`

```json
{
  "status": "ok"
}
```

---

## Auth Endpoints

### POST /api/auth/register

Create a user account.

#### Request Body

```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

#### Validation

- `email`: required, valid email format
- `password`: required, minimum 6 characters

#### Success Response `201`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com"
    },
    "token": "<jwt_token>"
  }
}
```

#### Error Responses

- `400` email already in use
- `400` validation error

---

### POST /api/auth/login

Login an existing user.

#### Request Body

```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

#### Success Response `200`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com"
    },
    "token": "<jwt_token>"
  }
}
```

#### Error Responses

- `401` invalid email or password
- `400` validation error

---

## User Endpoint

### GET /api/users/me

Get profile of currently authenticated user.

#### Headers

```http
Authorization: Bearer <jwt_token>
```

#### Success Response `200`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "createdAt": "2026-04-16T10:20:30.000Z"
  }
}
```

#### Error Responses

- `401` missing/invalid token
- `404` user not found

---

## Task Endpoints (Protected)

All task endpoints require:

```http
Authorization: Bearer <jwt_token>
```

### POST /api/tasks

Create a new task.

#### Request Body

```json
{
  "title": "Finish assignment",
  "description": "Implement API and tests",
  "dueDate": "2026-05-01T10:00:00.000Z",
  "status": "pending"
}
```

#### Validation

- `title`: required, non-empty string
- `description`: optional string
- `dueDate`: required, ISO date
- `status`: optional, one of `pending | completed`

#### Success Response `201`

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "6800b6d5a86a8d6a8aaf17be",
    "userId": 1,
    "title": "Finish assignment",
    "description": "Implement API and tests",
    "dueDate": "2026-05-01T10:00:00.000Z",
    "status": "pending",
    "createdAt": "2026-04-16T12:00:00.000Z",
    "updatedAt": "2026-04-16T12:00:00.000Z"
  }
}
```

#### Error Responses

- `400` validation error
- `401` unauthorized

---

### GET /api/tasks

Get all tasks for logged-in user.

#### Success Response `200`

```json
{
  "success": true,
  "data": [
    {
      "_id": "6800b6d5a86a8d6a8aaf17be",
      "userId": 1,
      "title": "Finish assignment",
      "description": "Implement API and tests",
      "dueDate": "2026-05-01T10:00:00.000Z",
      "status": "pending",
      "createdAt": "2026-04-16T12:00:00.000Z",
      "updatedAt": "2026-04-16T12:00:00.000Z"
    }
  ]
}
```

#### Error Responses

- `401` unauthorized

---

### GET /api/tasks/:id

Get a single task by MongoDB task ID.

#### Success Response `200`

```json
{
  "success": true,
  "data": {
    "_id": "6800b6d5a86a8d6a8aaf17be",
    "userId": 1,
    "title": "Finish assignment",
    "description": "Implement API and tests",
    "dueDate": "2026-05-01T10:00:00.000Z",
    "status": "pending",
    "createdAt": "2026-04-16T12:00:00.000Z",
    "updatedAt": "2026-04-16T12:00:00.000Z"
  }
}
```

#### Error Responses

- `400` invalid ID format
- `401` unauthorized
- `403` task belongs to another user
- `404` task not found

---

### PATCH /api/tasks/:id

Partially update a task.

#### Request Body (any subset)

```json
{
  "title": "Finish backend assignment",
  "description": "Updated details",
  "dueDate": "2026-05-02T10:00:00.000Z",
  "status": "completed"
}
```

At least one updatable field is required.

#### Success Response `200`

```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "_id": "6800b6d5a86a8d6a8aaf17be",
    "userId": 1,
    "title": "Finish backend assignment",
    "description": "Updated details",
    "dueDate": "2026-05-02T10:00:00.000Z",
    "status": "completed",
    "createdAt": "2026-04-16T12:00:00.000Z",
    "updatedAt": "2026-04-16T12:30:00.000Z"
  }
}
```

#### Error Responses

- `400` validation error
- `401` unauthorized
- `403` task belongs to another user
- `404` task not found

---

### DELETE /api/tasks/:id

Delete a task.

#### Success Response `200`

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

#### Error Responses

- `401` unauthorized
- `403` task belongs to another user
- `404` task not found

---

## Validation & Error Handling Scenarios

Use these to verify API behavior:

1. Register with invalid email → `400`
2. Register duplicate email → `400`
3. Login with wrong password → `401`
4. Access protected route without token → `401`
5. Create task with missing `title` → `400`
6. Create task with invalid `dueDate` → `400`
7. Create task with invalid `status` → `400`
8. Access another user's task → `403`
9. Use malformed task ID (e.g. `123`) → `400`

---

## Suggested Postman Layout (Manual, No Import File Needed)

Create a Postman collection manually with folders:

- `Setup`
  - `GET /health`
- `Auth`
  - `POST /api/auth/register` (User A)
  - `POST /api/auth/register` (User B)
  - `POST /api/auth/login` (User A)
  - `POST /api/auth/login` (User B)
- `User`
  - `GET /api/users/me`
- `Tasks`
  - `POST /api/tasks`
  - `GET /api/tasks`
  - `GET /api/tasks/:id`
  - `PATCH /api/tasks/:id`
  - `DELETE /api/tasks/:id`
- `Negative Tests`
  - unauthorized / invalid payload / cross-user access

Environment variables to add in Postman:

- `baseUrl`
- `tokenA`
- `tokenB`
- `taskIdA`

In login request test script:

```javascript
pm.environment.set("tokenA", pm.response.json().data.token);
```

In create-task request test script:

```javascript
pm.environment.set("taskIdA", pm.response.json().data._id);
```
