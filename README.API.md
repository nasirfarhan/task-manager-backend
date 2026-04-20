# Task Manager API Documentation

This document provides detailed API documentation for the Task Manager backend.

## Enhanced API Summary

This version adds reminder simulation, category/tag management, task filtering by taxonomy, and completed-task external webhook integration.

### New Endpoints

- `GET /api/tasks/filter`
- `POST /api/categories`
- `GET /api/categories`
- `GET /api/categories/:id`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`
- `POST /api/tags`
- `GET /api/tags`
- `GET /api/tags/:id`
- `PATCH /api/tags/:id`
- `DELETE /api/tags/:id`

### Modified Endpoints

- `POST /api/tasks` now accepts optional `categoryId` and `tagIds`, and schedules reminder processing.
- `PATCH /api/tasks/:id` now supports `categoryId` and `tagIds`, reschedules/cancels reminders, and triggers completed webhook on status transition.

## Base URL

- Local: `http://localhost:5000`

## Local Setup Notes (For Testing These Endpoints)

- Start server with `npm run dev`.
- Use a valid JWT from login for all protected endpoints.
- For quick reminder verification, set `REMINDER_LEAD_MINUTES=1` in `.env`.
- For webhook verification, set both `REMINDER_WEBHOOK_URL` and `ANALYTICS_WEBHOOK_URL` to `webhook.site` URLs.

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
  "categoryId": "6802f03f18cb56fef4f3e3c1",
  "tagIds": ["6802f06a18cb56fef4f3e3d1", "6802f07018cb56fef4f3e3d2"],
  "dueDate": "2026-05-01T10:00:00.000Z",
  "status": "pending"
}
```

#### Validation

- `title`: required, non-empty string
- `description`: optional string
- `categoryId`: optional MongoDB ObjectId (must belong to authenticated user)
- `tagIds`: optional array of MongoDB ObjectId values (must belong to authenticated user)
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
    "categoryId": {
      "_id": "6802f03f18cb56fef4f3e3c1",
      "name": "Work"
    },
    "tagIds": [
      {
        "_id": "6802f06a18cb56fef4f3e3d1",
        "name": "High Priority"
      },
      {
        "_id": "6802f07018cb56fef4f3e3d2",
        "name": "Client A"
      }
    ],
    "dueDate": "2026-05-01T10:00:00.000Z",
    "status": "pending",
    "createdAt": "2026-04-16T12:00:00.000Z",
    "updatedAt": "2026-04-16T12:00:00.000Z"
  }
}
```

#### Reminder Scheduling Behavior

- If task status is `pending` and `dueDate` is in the future, a reminder is scheduled.
- By default, reminder trigger time is `dueDate - 1 hour`.
- This lead time is configurable through `REMINDER_LEAD_MINUTES`.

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
      "categoryId": {
        "_id": "6802f03f18cb56fef4f3e3c1",
        "name": "Work"
      },
      "tagIds": [
        {
          "_id": "6802f06a18cb56fef4f3e3d1",
          "name": "High Priority"
        }
      ],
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

### GET /api/tasks/filter

Filter tasks by category and/or tags.

#### Query Params

- `categoryId` (optional): category ObjectId
- `tagIds` (optional): comma-separated tag IDs
- `tags` (optional): comma-separated tag names (case-insensitive)

You can combine parameters together.

#### Example

`GET /api/tasks/filter?categoryId=6802f03f18cb56fef4f3e3c1&tags=client%20a,high%20priority`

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
      "categoryId": {
        "_id": "6802f03f18cb56fef4f3e3c1",
        "name": "Work"
      },
      "tagIds": [
        {
          "_id": "6802f06a18cb56fef4f3e3d1",
          "name": "High Priority"
        }
      ],
      "dueDate": "2026-05-01T10:00:00.000Z",
      "status": "pending",
      "createdAt": "2026-04-16T12:00:00.000Z",
      "updatedAt": "2026-04-16T12:00:00.000Z"
    }
  ]
}
```

#### Error Responses

- `400` invalid query values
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
    "categoryId": {
      "_id": "6802f03f18cb56fef4f3e3c1",
      "name": "Work"
    },
    "tagIds": [
      {
        "_id": "6802f06a18cb56fef4f3e3d1",
        "name": "High Priority"
      }
    ],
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
  "categoryId": "6802f03f18cb56fef4f3e3c1",
  "tagIds": ["6802f06a18cb56fef4f3e3d1"],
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
    "categoryId": {
      "_id": "6802f03f18cb56fef4f3e3c1",
      "name": "Work"
    },
    "tagIds": [
      {
        "_id": "6802f06a18cb56fef4f3e3d1",
        "name": "High Priority"
      }
    ],
    "dueDate": "2026-05-02T10:00:00.000Z",
    "status": "completed",
    "createdAt": "2026-04-16T12:00:00.000Z",
    "updatedAt": "2026-04-16T12:30:00.000Z"
  }
}
```

#### Completion Webhook Behavior

- If status changes from `pending` to `completed`, API sends `POST` payload to `ANALYTICS_WEBHOOK_URL`.
- Payload includes: task ID, title, completion date, and user ID.
- Retry on webhook failure: 3 attempts with exponential backoff by default.

#### Reminder Behavior on Update

- If pending task due date changes, reminder is rescheduled.
- If task becomes completed, existing reminder is canceled.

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

#### Behavior

- Any scheduled reminder for this task is canceled.

#### Error Responses

- `401` unauthorized
- `403` task belongs to another user
- `404` task not found

---

## Category Endpoints (Protected)

All category endpoints require:

```http
Authorization: Bearer <jwt_token>
```

### POST /api/categories

Create a category.

#### Request Body

```json
{
  "name": "Work"
}
```

#### Success Response `201`

```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "_id": "6802f03f18cb56fef4f3e3c1",
    "userId": 1,
    "name": "Work",
    "normalizedName": "work",
    "createdAt": "2026-04-20T09:00:00.000Z",
    "updatedAt": "2026-04-20T09:00:00.000Z"
  }
}
```

### GET /api/categories

Get all categories for authenticated user.

### GET /api/categories/:id

Get one category by ID.

### PATCH /api/categories/:id

Update category name.

#### Request Body

```json
{
  "name": "Urgent"
}
```

### DELETE /api/categories/:id

Delete category.

#### Behavior

- Tasks using this category are updated to `categoryId: null`.

---

## Tag Endpoints (Protected)

All tag endpoints require:

```http
Authorization: Bearer <jwt_token>
```

### POST /api/tags

Create a tag.

#### Request Body

```json
{
  "name": "High Priority"
}
```

### GET /api/tags

Get all tags for authenticated user.

### GET /api/tags/:id

Get one tag by ID.

### PATCH /api/tags/:id

Update tag name.

### DELETE /api/tags/:id

Delete tag.

#### Behavior

- Tag is removed from all authenticated user's tasks.

---

## External Integration Configuration

Optional environment variables:

```env
REMINDER_LEAD_MINUTES=60
REMINDER_WEBHOOK_URL=https://webhook.site/your-reminder-endpoint
ANALYTICS_WEBHOOK_URL=https://webhook.site/your-analytics-endpoint
ANALYTICS_WEBHOOK_RETRY_ATTEMPTS=3
ANALYTICS_WEBHOOK_BASE_DELAY_MS=1000
```

Runtime notes:

- Reminder queue is in-memory (`setTimeout`) and is rebuilt on startup from pending tasks.
- Reminder events are logged to console and `logs/reminders.log`.
- Reminder webhook is optional (`REMINDER_WEBHOOK_URL`).
- Completion analytics webhook is optional (`ANALYTICS_WEBHOOK_URL`) with retry/backoff.

---

## Validation & Error Handling Scenarios

Use these to verify API behavior:

1. Register with invalid email -> `400`
2. Register duplicate email -> `400`
3. Login with wrong password -> `401`
4. Access protected route without token -> `401`
5. Create task with missing `title` -> `400`
6. Create task with invalid `dueDate` -> `400`
7. Create task with invalid `status` -> `400`
8. Access another user's task -> `403`
9. Use malformed task ID (e.g. `123`) -> `400`
10. Create task with another user's `categoryId` -> `400`
11. Update task with another user's `tagIds` -> `400`
12. Trigger completion webhook with invalid URL and verify retry logging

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
- `Categories`
  - `POST /api/categories`
  - `GET /api/categories`
  - `PATCH /api/categories/:id`
  - `DELETE /api/categories/:id`
- `Tags`
  - `POST /api/tags`
  - `GET /api/tags`
  - `PATCH /api/tags/:id`
  - `DELETE /api/tags/:id`
- `Tasks`
  - `POST /api/tasks`
  - `GET /api/tasks`
  - `GET /api/tasks/filter`
  - `GET /api/tasks/:id`
  - `PATCH /api/tasks/:id`
  - `DELETE /api/tasks/:id`
- `Negative Tests`
  - unauthorized / invalid payload / cross-user access

Environment variables to add in Postman:

- `baseUrl`
- `tokenA`
- `tokenB`
- `categoryIdA`
- `tagIdA`
- `taskIdA`

In login request test script:

```javascript
pm.environment.set("tokenA", pm.response.json().data.token);
```

In create-category request test script:

```javascript
pm.environment.set("categoryIdA", pm.response.json().data._id);
```

In create-tag request test script:

```javascript
pm.environment.set("tagIdA", pm.response.json().data._id);
```

In create-task request test script:

```javascript
pm.environment.set("taskIdA", pm.response.json().data._id);
```
