# Task Management System (REST API)

A beginner-friendly backend project built for the **SheBuilds Internship – Milestone Project 3**.
It is a REST API that lets you create, view, update, delete, filter, search and sort tasks, and see a task summary.
All data is stored in **MongoDB Atlas** using **Mongoose**.

---

## Table of Contents
1. [Features](#features)
2. [Technologies](#technologies)
3. [Folder Structure](#folder-structure)
4. [Run It Locally](#run-it-locally)
5. [MongoDB Atlas Setup](#mongodb-atlas-setup)
6. [Environment Variables](#environment-variables)
7. [API Endpoints](#api-endpoints)
8. [Request and Response Examples](#request-and-response-examples)
9. [Validation and Error Handling](#validation-and-error-handling)
10. [Testing with Postman](#testing-with-postman)
11. [Automated Tests](#automated-tests)
12. [GitHub Instructions](#github-instructions)
13. [Deployment (Render or Railway)](#deployment-render-or-railway)
14. [Git Commit History](#git-commit-history)
15. [Troubleshooting](#troubleshooting)

---

## Features
- Create, read (all / single), update and delete tasks (full CRUD)
- Task fields: title, description, status, priority, due date, createdAt, updatedAt
- Defaults: status = `Pending`, priority = `Medium`
- Filter by **status** and **priority**
- **Search** tasks by title (case-insensitive)
- **Sort** by creation date or due date
- Task **summary**: total, pending, in progress, completed
- Input validation and clear JSON error messages (400, 404, 500)
- Invalid MongoDB IDs and missing tasks are handled; the server does not crash on errors
- Credentials kept in environment variables (`.env` is never pushed to GitHub)

## Technologies
Node.js · Express.js · MongoDB Atlas · Mongoose · dotenv · Postman

## Folder Structure
```
Task-Management-System/
├── config/
│   └── db.js                  # MongoDB connection (Mongoose)
├── controllers/
│   └── taskController.js      # Logic for every endpoint
├── middleware/
│   ├── asyncHandler.js        # Catches errors from async functions
│   ├── errorMiddleware.js     # 404 handler + central error handler
│   └── validateObjectId.js    # Rejects invalid MongoDB IDs
├── models/
│   └── taskModel.js           # Task schema / model
├── routes/
│   └── taskRoutes.js          # Express Router for /api/tasks
├── utils/
│   ├── ApiError.js            # Error with an HTTP status code
│   ├── constants.js           # Allowed status / priority values
│   └── queryBuilder.js        # Builds filter, search and sort from the URL
├── test/                      # Automated tests (node:test, no database needed)
├── postman/                   # Postman collection + environments
├── .env                       # Local settings (placeholders, NOT pushed to GitHub)
├── .env.example               # Template for the environment variables
├── .gitignore
├── package.json
├── render.yaml                # Optional Render deployment blueprint
├── server.js                  # App entry point
└── README.md
```

## Run It Locally

**Requirements:** [Node.js](https://nodejs.org) 18.11 or newer, a free MongoDB Atlas account, Postman.

```bash
# 1. Go into the project folder
cd Task-Management-System

# 2. Install dependencies
npm install

# 3. Create your .env file (skip if .env already exists)
cp .env.example .env          # Windows: copy .env.example .env

# 4. Open .env and put your real MongoDB Atlas connection string in MONGODB_URI

# 5. Start the server
npm start                     # or: npm run dev  (auto-restarts when files change)
```

You should see:
```
MongoDB connected: ac-xxxxxxx-shard-00-00.xxxxx.mongodb.net
Server running in development mode on port 5000
```
Open <http://localhost:5000> in the browser to see the welcome message.

> `npm install` also creates `package-lock.json`. Commit that file so Render/Railway install the same versions.

## MongoDB Atlas Setup
1. Go to <https://www.mongodb.com/cloud/atlas/register> and create a free account.
2. Click **Create** a deployment and choose the free **M0** cluster. Pick any provider/region close to you and create it.
3. **Create a database user** (Security → Database Access → *Add New Database User*):
   - Authentication: *Password*
   - Choose a username and a password (use letters and numbers; special characters must be URL-encoded)
   - Role: *Read and write to any database*
4. **Allow network access** (Security → Network Access → *Add IP Address*):
   - For local development click *Add Current IP Address*.
   - For deployment on Render/Railway choose **Allow access from anywhere** (`0.0.0.0/0`), because their IP addresses change.
5. **Get the connection string:** Database → *Connect* → *Drivers* → copy the string. It looks like:
   ```
   mongodb+srv://<db_username>:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<db_username>` and `<db_password>`, and add the database name **before** the `?`:
   ```
   mongodb+srv://myUser:myPassword@cluster0.abcde.mongodb.net/task-management-system?retryWrites=true&w=majority
   ```
7. Paste it into the `MONGODB_URI` variable in your `.env` file.

The database and the `tasks` collection are created automatically when you save the first task.

## Environment Variables

| Variable      | Required | Description                                                         | Example                            |
|---------------|----------|---------------------------------------------------------------------|------------------------------------|
| `PORT`        | No       | Port the server uses (default `5000`; Render/Railway set it for you) | `5000`                             |
| `NODE_ENV`    | No       | `development` or `production` (production hides error details)       | `development`                      |
| `MONGODB_URI` | **Yes**  | MongoDB Atlas connection string                                      | `mongodb+srv://user:pass@.../task-management-system?...` |

Never write these values in the code and never commit `.env`. It is already listed in `.gitignore`.

## API Endpoints

| Method | Endpoint                          | Description                          | Success code |
|--------|-----------------------------------|--------------------------------------|--------------|
| GET    | `/`                               | Welcome message / health check       | 200 |
| POST   | `/api/tasks`                      | Create a new task                    | 201 |
| GET    | `/api/tasks`                      | Get all tasks                        | 200 |
| GET    | `/api/tasks/:id`                  | Get one task by ID                   | 200 |
| PATCH  | `/api/tasks/:id`                  | Update a task (send only changed fields) | 200 |
| DELETE | `/api/tasks/:id`                  | Delete a task                        | 200 |
| GET    | `/api/tasks/stats`                | Task summary (total / pending / in progress / completed) | 200 |
| GET    | `/api/tasks?status=Pending`       | Filter by status                     | 200 |
| GET    | `/api/tasks?priority=High`        | Filter by priority                   | 200 |
| GET    | `/api/tasks?search=assignment`    | Search by title                      | 200 |
| GET    | `/api/tasks?sort=latest`          | Sort tasks                           | 200 |

### Task fields

| Field         | Type   | Rules                                                    |
|---------------|--------|----------------------------------------------------------|
| `title`       | String | **Required**, max 100 characters                          |
| `description` | String | Optional, max 500 characters                              |
| `status`      | String | `Pending` (default), `In Progress`, `Completed`           |
| `priority`    | String | `Low`, `Medium` (default), `High`                         |
| `dueDate`     | Date   | Optional, e.g. `2026-12-31`                               |
| `createdAt`   | Date   | Added automatically                                       |
| `updatedAt`   | Date   | Updated automatically on every change                     |

### Query parameters for `GET /api/tasks`
They can be combined, e.g. `/api/tasks?status=Pending&priority=High&search=assign&sort=dueDate`

| Parameter  | Values                                         | Notes |
|------------|------------------------------------------------|-------|
| `status`   | `Pending`, `In Progress`, `Completed`          | Not case-sensitive. Use `In%20Progress` in URLs. |
| `priority` | `Low`, `Medium`, `High`                        | Not case-sensitive |
| `search`   | any text                                       | Matches part of the title, ignoring case |
| `sort`     | `latest` (default), `oldest`, `dueDate`, `dueDateDesc` | `latest`/`oldest` use creation date. With `dueDate`, tasks without a due date come first (MongoDB treats empty values as smallest). |

## Request and Response Examples

**Create a task** — `POST /api/tasks`
```json
{
  "title": "Submit internship assignment",
  "description": "Finish the Task Management System and push to GitHub",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-31"
}
```
Response `201 Created`
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "64b7f0f2a1b2c3d4e5f60718",
    "title": "Submit internship assignment",
    "description": "Finish the Task Management System and push to GitHub",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-31T00:00:00.000Z",
    "createdAt": "2026-12-14T09:30:00.000Z",
    "updatedAt": "2026-12-14T09:30:00.000Z",
    "__v": 0
  }
}
```

**Get all tasks** — `GET /api/tasks` → `200 OK`
```json
{ "success": true, "count": 2, "data": [ { "...": "task objects" } ] }
```

**Update a task** — `PATCH /api/tasks/64b7f0f2a1b2c3d4e5f60718`
```json
{ "status": "In Progress" }
```
Response `200 OK`
```json
{ "success": true, "message": "Task updated successfully", "data": { "...": "updated task" } }
```

**Task summary** — `GET /api/tasks/stats` → `200 OK`
```json
{ "success": true, "data": { "total": 4, "pending": 1, "inProgress": 1, "completed": 2 } }
```

**Delete a task** — `DELETE /api/tasks/64b7f0f2a1b2c3d4e5f60718` → `200 OK`
```json
{ "success": true, "message": "Task deleted successfully", "data": { "...": "deleted task" } }
```

## Validation and Error Handling

All errors use the same JSON shape: `{ "success": false, "message": "..." }`.

| Situation                                   | Status | Example message |
|---------------------------------------------|--------|-----------------|
| Missing title / invalid status or priority / title too long / bad date | 400 | `Validation failed` + an `errors` list with the field names |
| Invalid MongoDB ID in the URL               | 400 | `Invalid task ID: "12345". A valid ID has 24 hexadecimal characters.` |
| Invalid filter or sort value                | 400 | `Invalid status "Done". Allowed values: Pending, In Progress, Completed` |
| Update request with no fields               | 400 | `Provide at least one field to update: ...` |
| Malformed JSON body                         | 400 | `Invalid JSON in request body` |
| Task not found                              | 404 | `Task not found with ID 64b7f0f2a1b2c3d4e5f60718` |
| Route does not exist                        | 404 | `Route not found: GET /api/unknown` |
| Unexpected server / database error          | 500 | `Internal Server Error` (details are hidden in production) |

How the server stays alive: every controller is wrapped in `asyncHandler`, so any error is passed to `middleware/errorMiddleware.js`, which turns it into a JSON response instead of crashing the app.

## Testing with Postman
1. Start the server (`npm start`).
2. In Postman click **Import** and select the files in the `postman/` folder:
   - `Task-Management-System.postman_collection.json`
   - `Local.postman_environment.json` (and `Production.postman_environment.json` after you deploy)
3. Select the **Task Management - Local** environment (top right).
4. Run the requests in order, or click the collection → **Run** to execute everything.

The collection has **39 requests** in 8 folders:

| Folder | What it tests |
|--------|---------------|
| 1. Health Check | `GET /` |
| 2. Create Tasks | `POST` with all fields, with title only (defaults), several sample tasks |
| 3. Read Tasks | Get all, get one by ID |
| 4. Update Task | `PATCH` one field, several fields, mark completed |
| 5. Filter, Search and Sort | status, priority, search, latest, oldest, due date, combined |
| 6. Task Summary | `GET /api/tasks/stats` |
| 7. Delete Task | `DELETE`, then confirm it returns 404 |
| 8. Error Responses | missing title, wrong status/priority/date, bad JSON, invalid IDs, not found, unknown route, invalid filters |

Every request has automated Postman tests and the successful (and error) requests include a saved **example response**.
The first create request stores the new task's ID in the `taskId` variable automatically, so later requests work without copy-pasting.

> A **500** error only happens on unexpected failures (e.g. the database goes offline), so it is not part of the normal run. You can see it by stopping your Atlas connection (remove your IP from Network Access) and calling `GET /api/tasks`.

## Automated Tests
```bash
npm test
```
Runs 23 tests with Node's built-in test runner. They check the query builder, the error middleware and the controllers (using an in-memory stand-in for the database, so they need no internet or Atlas connection).

## GitHub Instructions
1. Create a new **empty** repository on <https://github.com/new> named `Task-Management-System` (do not add a README, .gitignore or license, because the project already has them).
2. In your project folder:
   ```bash
   git status                      # make sure .env is NOT listed
   git remote add origin https://github.com/<your-username>/Task-Management-System.git
   git branch -M main
   git push -u origin main
   ```
3. Check on GitHub that `.env` and `node_modules` are not there (`.env.example` should be).

**Made a mistake and pushed secrets?** Immediately change your Atlas database password, then remove the file from git with `git rm --cached .env`.

**Want the commits to show your name?** The included commits use a placeholder author. Set your details and rewrite the authors **before** your first push:
```bash
git config user.name "Your Name"
git config user.email "you@example.com"
git rebase -r --root --exec "git commit --amend --no-edit --reset-author"
```

**Daily workflow:** `git add .` → `git commit -m "feat: describe your change"` → `git push`

## Deployment (Render or Railway)
First push the project to GitHub (see above) and make sure Atlas allows `0.0.0.0/0` in Network Access.

### Option A: Render (free tier)
1. Sign in at <https://render.com> with GitHub.
2. **New +** → **Web Service** → select your `Task-Management-System` repository.
3. Settings:
   - Runtime: **Node**
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance type: **Free**
4. Under **Environment** add:
   - `MONGODB_URI` = your Atlas connection string
   - `NODE_ENV` = `production`
   (do **not** add `PORT`; Render provides it)
5. Click **Create Web Service**. After the build you get a URL like `https://task-management-system.onrender.com`.
6. Open that URL: you should see the welcome JSON with `"database": "connected"`.

Shortcut: the included `render.yaml` lets you use **New + → Blueprint** instead of filling the form. You still paste `MONGODB_URI` in the dashboard.
Free services sleep after inactivity, so the first request can take about 30–60 seconds.

### Option B: Railway
1. Sign in at <https://railway.com> with GitHub.
2. **New Project** → **Deploy from GitHub repo** → choose `Task-Management-System`.
3. Open the service → **Variables** → add `MONGODB_URI` and `NODE_ENV=production`.
4. Open **Settings → Networking → Generate Domain** to get a public URL.
5. Railway detects Node.js and runs `npm start` automatically.

### After deploying
In Postman, select the **Task Management - Production** environment, edit `baseUrl` to your live URL, and run the collection again.

## Git Commit History
The project was built step by step with meaningful commits:

| # | Commit message |
|---|----------------|
| 1 | chore: initialize Node.js project with package.json and .gitignore |
| 2 | chore: add .env.example with documented environment variables |
| 3 | feat: add MongoDB Atlas connection using Mongoose and env variables |
| 4 | feat: create Task schema with status, priority, due date and timestamps |
| 5 | feat: add ApiError, async handler and MongoDB ObjectId validation middleware |
| 6 | feat: add centralized error middleware with 400, 404 and 500 JSON responses |
| 7 | feat: add query builder for status, priority, title search and sorting |
| 8 | feat: add create task and list tasks controllers with filter, search and sort |
| 9 | feat: add get by ID, partial update and delete task controllers |
| 10 | feat: add task summary statistics controller |
| 11 | feat: add task routes with Express Router and /stats before /:id |
| 12 | feat: create Express server with middleware, health route and error handling |
| 13 | test: add unit tests for query builder, error middleware and controllers |
| 14 | docs: add complete Postman collection and environments with tests and response examples |
| 15 | chore: add Render blueprint for deployment |
| 16 | docs: add complete README with setup, API and deployment guide |

Run `git log --oneline` to see them.

## Troubleshooting
| Problem | Fix |
|---------|-----|
| `MONGODB_URI is not defined` | Create the `.env` file (copy `.env.example`) and fill in `MONGODB_URI` |
| `bad auth` / `Authentication failed` | Wrong Atlas username or password. Special characters in the password must be URL-encoded (`@` → `%40`) |
| `Server selection timed out` / `ENOTFOUND` | Add your IP in Atlas → Network Access (or `0.0.0.0/0`), check your internet connection |
| `EADDRINUSE: port already in use` | Change `PORT` in `.env`, or stop the other program using port 5000 |
| `Cannot find module 'express'` | Run `npm install` |
| `GET /api/tasks/stats` returns "Invalid task ID" | The `/stats` route must stay above `/:id` in `routes/taskRoutes.js` |

## License
MIT
