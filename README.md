# Task Management System API

A REST API for managing tasks with Node.js, Express, MongoDB, and Mongoose. Tasks are persisted in MongoDB and include title, description, status, priority, optional due date, and automatic creation/update timestamps.

## Features

- Create, retrieve, update, and delete tasks.
- Validate task input, allowed status/priority values, and task IDs.
- Filter by status and priority; search titles case-insensitively.
- Sort by creation date or due date.
- Paginate task results with `page` and `limit`.
- Get totals for all tasks and each status.
- Return JSON error responses for invalid input, missing routes/tasks, and server errors.

## Requirements

- Node.js 20 or later
- MongoDB locally or a MongoDB Atlas cluster

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Keep `.env` private; it is ignored by Git.

3. Start the server:

   ```sh
   npm run dev
   ```

   The API listens on `http://localhost:3000` by default. Set `PORT` to change it. For production, run `npm start`.

4. Run the validation tests:

   ```sh
   npm test
   ```

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `MONGODB_URI` | Yes | MongoDB connection URI. |

## API endpoints

All responses are JSON. Task objects contain `_id`, `title`, `description`, `status`, `priority`, `dueDate`, `createdAt`, and `updatedAt`. Default status is `Pending`; default priority is `Medium`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | API and MongoDB health check |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks` | List tasks (paginated) |
| `GET` | `/api/tasks/stats` | Get task counts by status |
| `GET` | `/api/tasks/:id` | Get one task |
| `PATCH` | `/api/tasks/:id` | Update supplied task fields |
| `DELETE` | `/api/tasks/:id` | Delete one task |

### Create task

`POST /api/tasks`

```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```

Only `title` is required. `description` is optional, `dueDate` can be a valid date string or `null`, and omitted status/priority use their defaults. Status values: `Pending`, `In Progress`, `Completed`. Priority values: `Low`, `Medium`, `High`.

### List, filter, search, sort, and paginate

`GET /api/tasks?status=Pending&priority=High&search=assignment&sort=latest&page=1&limit=20`

Every query parameter is optional. `sort` accepts `latest` (default), `oldest`, `dueDateAsc`, or `dueDateDesc`; `page` defaults to `1`; `limit` defaults to `20` and must be between `1` and `100`. The response contains a `data` array and `pagination` metadata.

### Task summary

`GET /api/tasks/stats` returns `total`, `pending`, `inProgress`, and `completed` counts.

## HTTP status codes

- `200` — successful retrieval, update, or deletion
- `201` — task created
- `400` — invalid input, query, or task ID
- `404` — task or route not found
- `500` — unexpected server error
- `503` — database unavailable at the health check

## Postman

Import [`postman/Task-Management-System.postman_collection.json`](postman/Task-Management-System.postman_collection.json) into Postman. The collection includes CRUD requests, filters, search/sort/pagination, summary, and example invalid/missing-resource requests. The Create task request saves the returned ID to the `taskId` collection variable for subsequent requests.

To demonstrate the project, run the requests against your local or deployed URL and capture successful CRUD responses and representative `400`/`404` responses in Postman.

## Deployment and submission

Deploy to a Node.js host such as Render or Railway, configure `MONGODB_URI` and `PORT` in the host's environment settings, and use the deployed URL as the Postman `baseUrl` variable. Use MongoDB Atlas for a hosted database. Do not commit credentials, screenshots containing secrets, or `.env`.

No live deployment or public repository URL is included in this starter workspace; add those links after publishing and deploying your own project.

## AI usage note

AI assistance was used to scaffold the project structure, implementation, tests, Postman collection, and this documentation. Review and understand the code, configure your own database/deployment, and be prepared to explain the implementation.
