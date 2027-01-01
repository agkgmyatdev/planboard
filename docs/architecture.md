# PlanBoard Architecture

## Overview

PlanBoard is a full-stack project and task management web
application built using a feature-oriented frontend
and a layered backend architecture.

The frontend communicates with the backend through a REST API.

Firebase manages authentication, while Neon PostgreSQL
stores application data.

## System Architecture

```mermaid
flowchart TD
    User[User Browser] --> Frontend[React Frontend]
    Frontend --> API[Express REST API]
    Frontend --> Firebase[Firebase Authentication]
    API --> Admin[Firebase Admin SDK]
    Admin --> Firebase
    API --> Prisma[Prisma ORM]
    Prisma --> Database[Neon PostgreSQL]
```

## Frontend Architecture

```text
app/src/
├── components/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── planner/
│   ├── projects/
│   ├── settings/
│   └── tasks/
├── lib/
├── pages/
├── index.css
├── main.jsx
└── router.jsx
```

### Responsibilities

- Render the user interface.
- Manage client-side routing.
- Handle authentication sessions.
- Validate and submit form data.
- Retrieve and mutate server data.
- Manage user-scoped query caches.
- Display loading, error, and empty states.

### State Management

TanStack Query manages server state, query caching,
invalidation, and asynchronous mutations.

React Hook Form manages form state and validation.

Firebase Authentication manages authentication sessions.

### Workspace and Theme

The shared workspace layout contains responsive navigation and headers.
Feature views own their query, filter, and presentation logic; shared controls
handle dialogs, form feedback, resource states, and notifications.
Theme preferences are managed by next-themes and semantic CSS tokens in
`app/src/index.css`.

The Today Planner derives its overdue, due-today, and completed groups from
existing task data and local calendar dates. It reuses task mutations for
creation, completion, and rescheduling rather than introducing a separate API.

## Backend Architecture

```text
api/src/
├── config/
├── controllers/
├── lib/
├── middlewares/
├── prisma/
├── routes/
├── services/
├── workers/
├── app.ts
└── server.ts
```

### Application Layers

| Layer       | Responsibility                            |
| ----------- | ----------------------------------------- |
| Routes      | Define API endpoints                      |
| Middlewares | Authentication, validation, rate limiting |
| Controllers | Handle requests and responses             |
| Services    | Application business logic                |
| Prisma      | Database schema and data access           |
| Workers     | Background processing                     |
| Config      | Environment and validation configuration  |
| Lib         | Shared infrastructure and utilities       |

## Request Lifecycle

```mermaid
flowchart TD
    Request[HTTP Request]
    Request --> Headers[Security Headers and CORS]
    Headers --> IPLimit[IP Rate Limiting]
    IPLimit --> Parser[Request Body Parser]
    Parser --> Routes[API Routes]
    Routes --> Auth[Authentication Middleware]
    Auth --> UserLimit[User Rate Limiting]
    UserLimit --> Validation[Input Validation]
    Validation --> Controller[Controller]
    Controller --> Service[Business Logic]
    Service --> Prisma[Prisma ORM]
    Prisma --> DB[PostgreSQL]
    DB --> Response[API Response]
```

This diagram represents a typical authenticated CRUD request.

Health and readiness endpoints are handled separately
from the normal API rate-limiting pipeline.

Sensitive operations require additional authentication
and rate-limiting checks.

## Authentication Architecture

PlanBoard uses Firebase Authentication for identity management.

Supported providers:

- Email and password
- Google

### Authentication Flow

1. The user signs in through Firebase.
2. Firebase provides an ID token.
3. The frontend sends the token in an Authorization header.
4. The backend verifies the token through Firebase Admin SDK.
5. The backend validates the provider and verified email.
6. Normal authenticated routes synchronize the Firebase
   identity with a local PostgreSQL user account.
7. Authorized requests proceed to application services.

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Firebase Auth
    participant B as Express API
    participant D as PostgreSQL

    U->>F: Sign in
    F->>A: Authenticate
    A-->>F: ID token
    F->>B: Authenticated API request
    B->>A: Verify ID token
    A-->>B: Verified identity
    B->>D: Synchronize local user
    D-->>B: User record
    B-->>F: API response
```

## Database Architecture

PlanBoard uses PostgreSQL through Prisma ORM.

### Core Models

| Model           | Purpose                           |
| --------------- | --------------------------------- |
| User            | Local application user profile    |
| Project         | User-owned projects               |
| Task            | User-owned tasks                  |
| AccountDeletion | Durable account deletion requests |

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ PROJECT : owns
    USER ||--o{ TASK : owns
    PROJECT o|--o{ TASK : contains
```

Tasks may optionally belong to projects.

The database enforces ownership consistency between
tasks and their associated projects.

AccountDeletion records are tracked separately from
the core resource relationships.

### Deletion Behavior

- Deleting a project also deletes its associated tasks.
- Deleting a user removes related projects and tasks.
- Account deletion requests are recorded before local
  account data is removed.
- A background worker completes Firebase account deletion.

## Security Architecture

- Firebase ID token verification
- Token revocation checks
- Verified email requirements
- Server-side resource ownership verification
- Zod request validation
- IP-based rate limiting
- User-based rate limiting
- Account deletion rate limiting
- Helmet security headers
- Restricted CORS origins
- Sensitive response cache prevention
- Environment variable validation
- Safe error responses

## Reliability Architecture

The backend includes:

- Database connection pooling
- Database connection timeouts
- Health endpoints
- Database readiness checks
- Graceful server shutdown
- Background account deletion processing
- Retry handling for failed deletion operations

Account deletion processing is controlled by
an environment feature flag.

## Deployment Environments

| Environment | Purpose                   |
| ----------- | ------------------------- |
| Development | Local feature development |
| Test        | Automated testing         |
| Staging     | Pre-release validation    |
| Production  | Stable public release     |

The application supports multiple deployment environments.

The current workflow reuses the existing Neon and Firebase
projects during local development.

Shared infrastructure must not be used for destructive
or unrestricted integration testing.

## Local Development

| Component | Address                          |
| --------- | -------------------------------- |
| Frontend  | http://localhost:5173            |
| Backend   | http://localhost:4000            |
| Health    | http://localhost:4000/api/health |
| Readiness | http://localhost:4000/api/ready  |

## Architecture Principles

- Separation of concerns
- Feature-oriented frontend organization
- Layered backend responsibilities
- Server-side authorization
- Explicit environment configuration
- Secure credential management
- Maintainability
- Testability
- Reliable error handling
