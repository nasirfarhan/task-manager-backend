# Task Manager Backend API

Node.js/Express API for user authentication and task management with:

- PostgreSQL for user data
- MongoDB for task data
- JWT authentication
- Request validation via express-validator
- Centralized error handling middleware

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
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Notes

- Users are stored in PostgreSQL table `users`.
- Table creation is auto-initialized on app start.
- Tasks are stored in MongoDB collection `tasks`.
- Task ownership is enforced via `userId` from JWT payload.
- PostgreSQL connection uses `DATABASE_URL`/`POSTGRES_URI` first (Neon), then local env fallback.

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
   services/
      userService.js        # PostgreSQL user queries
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
