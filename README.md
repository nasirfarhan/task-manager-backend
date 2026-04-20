# Task Manager Backend API

Node.js/Express API for user authentication and task management with:

- PostgreSQL for user data
- MongoDB for task data
- JWT authentication
- Request validation via express-validator
- Centralized error handling middleware
- In-memory scheduled task reminders (1 hour before due date by default)
- Dynamic categories and free-form tags
- Completed-task webhook delivery with retry/backoff

## Prerequisites

- Node.js 18+
- PostgreSQL (Neon recommended)
- MongoDB running locally or remotely

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create environment file:

   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your DB and JWT values.

   For Neon PostgreSQL, set:

   ```env
   DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
   ```

   For MongoDB Atlas, set:

   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/task_manager?retryWrites=true&w=majority&appName=TaskManager
   MONGODB_DB_NAME=task_manager
   ```

   If your MongoDB password contains special characters, URL-encode it.

   Optional reminder/analytics webhook settings:

   ```env
   REMINDER_LEAD_MINUTES=60
   REMINDER_WEBHOOK_URL=https://webhook.site/your-reminder-endpoint
   ANALYTICS_WEBHOOK_URL=https://webhook.site/your-analytics-endpoint
   ANALYTICS_WEBHOOK_RETRY_ATTEMPTS=3
   ANALYTICS_WEBHOOK_BASE_DELAY_MS=1000
   ```

## Local Quick Start (Enhanced Features)

1. Set faster reminder lead time for local demos:

   ```env
   REMINDER_LEAD_MINUTES=1
   ```

2. Use `webhook.site` (or any local endpoint) for simulated integrations:

   ```env
   REMINDER_WEBHOOK_URL=https://webhook.site/<reminder-endpoint-id>
   ANALYTICS_WEBHOOK_URL=https://webhook.site/<analytics-endpoint-id>
   ```

3. Start the API server:

   ```bash
   npm run dev
   ```

4. Validate startup:

   ```bash
   curl http://localhost:5000/health
   ```

5. Exercise enhanced flow:

   - Create category via `POST /api/categories`
   - Create tags via `POST /api/tags`
   - Create pending task with `dueDate`, `categoryId`, and `tagIds`
   - Verify reminder signal in server logs or `logs/reminders.log`
   - Mark task completed and verify analytics webhook payload delivery

## Database Setup (Detailed)

### PostgreSQL (Neon)

1. Create a Neon project and database.
2. Open your Neon dashboard and copy the connection string.
3. Put it in `.env` as `DATABASE_URL`.
4. Keep `sslmode=require` in the URL.
5. On app startup, the `users` table is auto-created by `src/db/initPostgres.js`.

### MongoDB (Atlas)

1. Create an Atlas cluster.
2. Create a database user (with read/write permissions).
3. Add your current IP in **Network Access**.
4. Set `MONGODB_URI` and `MONGODB_DB_NAME` in `.env`.
5. The tasks collection is created automatically on first write.

## Run the Application

Start in development mode:

   ```bash
   npm run dev
   ```

Optional quick check:

```bash
curl http://localhost:5000/health
```

If `.env` is missing, the server falls back to `.env.example` automatically.

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### User

- `GET /api/users/me` (auth required)

### Tasks (auth required)

- `POST /api/tasks`
- `GET /api/tasks`
- `GET /api/tasks/filter?categoryId=<id>&tagIds=<id1,id2>&tags=<name1,name2>`
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Categories (auth required)

- `POST /api/categories`
- `GET /api/categories`
- `GET /api/categories/:id`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`

### Tags (auth required)

- `POST /api/tags`
- `GET /api/tags`
- `GET /api/tags/:id`
- `PATCH /api/tags/:id`
- `DELETE /api/tags/:id`

## Notes

- Users are stored in PostgreSQL table `users`.
- Table creation is auto-initialized on app start.
- Tasks are stored in MongoDB collection `tasks`.
- Categories are stored in MongoDB collection `categories`.
- Tags are stored in MongoDB collection `tags`.
- Task ownership is enforced via `userId` from JWT payload.
- PostgreSQL connection uses `DATABASE_URL`/`POSTGRES_URI` first (Neon), then local env fallback.
- Reminders are simulated in-process using an in-memory queue (`setTimeout`).
- Reminder logs are appended to `logs/reminders.log`.
- When a task transitions to `completed`, the analytics webhook is posted with retry logic.

## Folder Structure

```text
src/
   app.js                  # Express app setup and route mounting
   server.js               # Startup flow and DB connections
   config/
      postgres.js           # PostgreSQL pool config (Neon/local fallback)
      mongo.js              # MongoDB connection config
   db/
      initPostgres.js       # Creates users table if not present
   controllers/
      authController.js     # Register/login handlers
      userController.js     # Profile handler
      taskController.js     # Task CRUD handlers
      categoryController.js # Category CRUD handlers
      tagController.js      # Tag CRUD handlers
   middleware/
      authMiddleware.js     # JWT protection
      errorHandler.js       # Global 404/error handlers
      validateRequest.js    # Validation result formatter
   models/
      taskModel.js          # Mongoose task schema
   routes/
      authRoutes.js
      userRoutes.js
      taskRoutes.js
      categoryRoutes.js
      tagRoutes.js
   services/
      userService.js        # PostgreSQL user queries
      analyticsWebhookService.js  # Completed task webhook + retries
      reminderNotificationService.js # Reminder log/webhook notifier
      reminderScheduler.js  # In-memory due-date reminder scheduler
   validators/
      authValidation.js
      taskValidation.js
   utils/
      appError.js
      asyncHandler.js
      jwt.js
```

## Design Decisions

- **Separation of concerns:** routes handle endpoints, controllers handle request logic, services/models handle data access.
- **Hybrid storage model:** users in PostgreSQL for relational integrity (unique email), tasks in MongoDB for flexible document modeling.
- **Security by default:** bcrypt password hashing, JWT-protected routes, and per-user task ownership checks.
- **Maintainability:** centralized error handling and dedicated validators keep behavior consistent and easier to extend.
- **Scheduling tradeoff:** reminders are intentionally lightweight and in-memory for simplicity; pending reminders are re-bootstrapped from MongoDB on server start.
- **Taxonomy model:** categories and tags are user-scoped resources so users can manage their own task organization safely.

## Design Choices For New Features

### Task Categorization

- Categories are **dynamically user-created** resources (instead of hard-coded enums).
- Rationale: this provides flexible organization across different user workflows without redeploying code for new category values.
- Security model: category usage is validated to ensure a user can only assign categories they own.

### Tag Management

- Tags are **free-form user-created** records with per-user uniqueness (`normalizedName` + `userId`).
- Rationale: free-form tags support personal workflows like `High Priority`, `Client A`, `Bug Fix` without schema churn.
- Cleanup behavior: deleting a tag automatically removes it from all of the user's tasks.

### Reminder Scheduling

- Reminders are simulated through an **in-memory timer queue** (`setTimeout`) keyed by task ID.
- Trigger time is computed as `dueDate - REMINDER_LEAD_MINUTES`.
- Update/cancel handling:
   - Updating due date clears existing timer and schedules a new one.
   - Completing or deleting a task cancels its timer.
   - On server restart, pending reminders are rebuilt by scanning future pending tasks.

### Webhook Delivery + Retry

- When task status transitions from `pending` to `completed`, a webhook payload is sent to `ANALYTICS_WEBHOOK_URL`.
- Retry policy uses configurable exponential backoff:
   - attempts: `ANALYTICS_WEBHOOK_RETRY_ATTEMPTS` (default: 3)
   - base delay: `ANALYTICS_WEBHOOK_BASE_DELAY_MS` (default: 1000 ms)
- Rationale: this approach keeps integrations robust against transient network failures while avoiding heavy queue infrastructure.
