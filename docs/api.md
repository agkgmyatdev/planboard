# PlanBoard REST API

## Overview

The PlanBoard REST API provides authenticated endpoints
for managing user profiles, projects, and tasks.

## Base URL

Development:

```text
http://localhost:4000/api
```

The production base URL is configured during deployment.

## Authentication

Protected endpoints require a valid Firebase ID token.

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

Authentication requirements:

- Valid Firebase ID token
- Non-revoked authentication session
- Verified email address
- Supported authentication provider

Supported providers:

- Email and password
- Google

## Request Headers

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
Content-Type: application/json
```

## Health Endpoints

| Method | Endpoint  | Authentication |
| ------ | --------- | -------------- |
| GET    | `/health` | No             |
| GET    | `/ready`  | No             |

### GET /health

Response: `200 OK`

```json
{
	"message": "PlanBoard API is running..."
}
```

### GET /ready

Response: `200 OK`

```json
{
	"status": "ready"
}
```

Response: `503 Service Unavailable`

```json
{
	"status": "not_ready"
}
```

## Account Endpoints

| Method | Endpoint        | Description              |
| ------ | --------------- | ------------------------ |
| GET    | `/auth/me`      | Retrieve current user    |
| PATCH  | `/auth/me`      | Update current user      |
| DELETE | `/auth/account` | Request account deletion |

### GET /auth/me

Response: `200 OK`

```json
{
	"user": {
		"id": "0193a23b-45c6-7000-8000-000000000001",
		"name": "Example User",
		"email": "user@example.com",
		"avatarUrl": null
	}
}
```

### PATCH /auth/me

Request:

```json
{
	"name": "Updated User"
}
```

| Field | Type   | Required | Constraints     |
| ----- | ------ | -------- | --------------- |
| name  | string | Yes      | 1–50 characters |

Additional fields are rejected.

Response: `200 OK`

Returns the updated `user` object.

### DELETE /auth/account

Requirements:

- Valid Firebase ID token
- Recent authentication within five minutes
- Account deletion feature enabled

Response: `202 Accepted`

```json
{
	"deletion": {
		"status": "pending",
		"requestedAt": "2026-12-01T10:00:00.000Z",
		"completedAt": null
	}
}
```

Response: `200 OK`

```json
{
	"deletion": {
		"status": "completed",
		"requestedAt": "2026-12-01T10:00:00.000Z",
		"completedAt": "2026-12-01T10:00:05.000Z"
	}
}
```

Local application data is removed as part of the deletion
request. Firebase account deletion is completed by a
background worker.

Account deletion is permanent.

## Project Endpoints

All project endpoints require authentication.

| Method | Endpoint        | Description      |
| ------ | --------------- | ---------------- |
| GET    | `/projects`     | List projects    |
| POST   | `/projects`     | Create project   |
| GET    | `/projects/:id` | Retrieve project |
| PATCH  | `/projects/:id` | Update project   |
| DELETE | `/projects/:id` | Delete project   |

### Project Object

```json
{
	"id": "0193a23b-45c6-7000-8000-000000000002",
	"name": "Website Development",
	"description": "Build a responsive website",
	"color": "#6366f1",
	"createdAt": "2026-12-01T10:00:00.000Z",
	"updatedAt": "2026-12-01T10:00:00.000Z"
}
```

### GET /projects

Returns projects owned by the authenticated user,
ordered by creation date in descending order.

Response: `200 OK`

```json
{
	"projects": []
}
```

### POST /projects

Request:

```json
{
	"name": "Website Development",
	"description": "Build a responsive website",
	"color": "#6366f1"
}
```

| Field       | Type           | Required | Constraints                 |
| ----------- | -------------- | -------- | --------------------------- |
| name        | string         | Yes      | 1–80 characters             |
| description | string or null | No       | Maximum 500 characters      |
| color       | string         | No       | Six-digit hexadecimal color |

Default color: `#6366f1`

Response: `201 Created`

Returns the created resource inside a `project` object.

### GET /projects/:id

The project ID must be a valid UUID.

Response: `200 OK`

Returns the requested `project` object.

Missing or inaccessible projects return `404 Not Found`.

### PATCH /projects/:id

Request:

```json
{
	"name": "Updated Project",
	"description": null
}
```

At least one supported field must be provided.

A null description clears the existing description.

Response: `200 OK`

Returns the updated `project` object.

### DELETE /projects/:id

Permanently deletes a project and its associated tasks.

Response: `204 No Content`

## Task Endpoints

All task endpoints require authentication.

| Method | Endpoint     | Description           |
| ------ | ------------ | --------------------- |
| GET    | `/tasks`     | List and filter tasks |
| POST   | `/tasks`     | Create task           |
| GET    | `/tasks/:id` | Retrieve task         |
| PATCH  | `/tasks/:id` | Update task           |
| DELETE | `/tasks/:id` | Delete task           |

### Task Status

| Value       | Description          |
| ----------- | -------------------- |
| TODO        | Task has not started |
| IN_PROGRESS | Task is in progress  |
| DONE        | Task is completed    |

Default: `TODO`

### Task Priority

| Value  | Description     |
| ------ | --------------- |
| LOW    | Low priority    |
| MEDIUM | Medium priority |
| HIGH   | High priority   |

Default: `MEDIUM`

### Task Object

```json
{
	"id": "0193a23b-45c6-7000-8000-000000000003",
	"title": "Create homepage",
	"description": "Implement homepage layout",
	"status": "TODO",
	"priority": "HIGH",
	"dueDate": "2026-12-31T00:00:00.000Z",
	"projectId": null,
	"createdAt": "2026-12-01T10:00:00.000Z",
	"updatedAt": "2026-12-01T10:00:00.000Z"
}
```

### GET /tasks

Returns user-owned tasks ordered by creation date
in descending order.

Optional query parameters:

| Parameter | Type | Description           |
| --------- | ---- | --------------------- |
| status    | enum | Filter by task status |
| priority  | enum | Filter by priority    |
| projectId | UUID | Filter by project     |

Example:

```http
GET /api/tasks?status=TODO&priority=HIGH
```

Response: `200 OK`

```json
{
	"tasks": []
}
```

### POST /tasks

Request:

```json
{
	"title": "Create homepage",
	"description": "Implement homepage layout",
	"status": "TODO",
	"priority": "HIGH",
	"dueDate": "2026-12-31",
	"projectId": null
}
```

| Field       | Type           | Required | Constraints             |
| ----------- | -------------- | -------- | ----------------------- |
| title       | string         | Yes      | 1–120 characters        |
| description | string or null | No       | Maximum 1000 characters |
| status      | enum           | No       | Supported status        |
| priority    | enum           | No       | Supported priority      |
| dueDate     | date or null   | No       | Valid date              |
| projectId   | UUID or null   | No       | User-owned project      |

Response: `201 Created`

Returns the created resource inside a `task` object.

### GET /tasks/:id

The task ID must be a valid UUID.

Response: `200 OK`

Returns the requested `task` object.

Missing or inaccessible tasks return `404 Not Found`.

### PATCH /tasks/:id

Request:

```json
{
	"status": "DONE"
}
```

At least one supported field must be provided.

Nullable fields may be cleared using null.

Response: `200 OK`

Returns the updated `task` object.

### DELETE /tasks/:id

Permanently deletes the selected task.

Response: `204 No Content`

## Error Responses

Standard error response:

```json
{
	"message": "Authentication required"
}
```

Validation error response:

```json
{
	"message": "Validation failed",
	"errors": {
		"name": ["Name is required"]
	}
}
```

## HTTP Status Codes

| Status | Description                       |
| ------ | --------------------------------- |
| 200    | Successful request                |
| 201    | Resource created                  |
| 202    | Request accepted                  |
| 204    | Success without response body     |
| 400    | Invalid request                   |
| 401    | Missing or invalid authentication |
| 403    | Forbidden                         |
| 404    | Resource or route not found       |
| 409    | Conflict                          |
| 413    | Request body too large            |
| 415    | Unsupported request encoding      |
| 429    | Too many requests                 |
| 500    | Internal server error             |
| 503    | Service temporarily unavailable   |

## Rate Limiting

| Policy             | Limit        | Window     |
| ------------------ | ------------ | ---------- |
| IP API             | 300 requests | 1 minute   |
| Authenticated user | 120 requests | 1 minute   |
| Account deletion   | 5 requests   | 15 minutes |

Policy identifiers:

- `ip-api`
- `user-api`
- `account-deletion`

Authenticated user limits use the verified Firebase UID.

IP-based limits depend on the trusted proxy configuration.

Rate limit response headers:

```http
RateLimit
RateLimit-Policy
```

Response: `429 Too Many Requests`

```json
{
	"message": "Too many requests. Try again later."
}
```

## Security

- Firebase ID token verification
- Token revocation checks
- Verified email requirements
- User-scoped authorization
- Restricted CORS configuration
- Request validation
- HTTP security headers
- Request body size limit of 10 KB
- Sensitive response cache protection

## Data Ownership

Projects and tasks are scoped to the authenticated user.

Users cannot access resources owned by another user.

Missing and inaccessible resources return equivalent
not-found responses.

## API Versioning

The API currently uses the `/api` prefix without
an explicit version number.
