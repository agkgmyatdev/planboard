<p align="center">
  <img src="app/public/brand/app-icon.png" alt="PlanBoard logo" width="80" />
</p>

# PlanBoard

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Continuous Integration](https://github.com/agkgmyatdev/planboard/actions/workflows/ci.yml/badge.svg)](https://github.com/agkgmyatdev/planboard/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/tag/agkgmyatdev/planboard?label=release)](https://github.com/agkgmyatdev/planboard/releases)

**Plan smarter. Achieve more.**

PlanBoard is a modern full-stack project and task management
web application designed to help individuals organize projects,
manage daily tasks, track deadlines, and improve productivity.

**[Open PlanBoard](https://planboard.from-mm.dev)** · [Release history](CHANGELOG.md) · [Report an issue](https://github.com/agkgmyatdev/planboard/issues)

## What’s New in v1.2.0

The Compact Professional Workspace update preserves the original PlanBoard
brand while redesigning authentication, navigation, Dashboard, Today, Projects,
Tasks, and Settings. It includes consistent light/dark surfaces, simplified
filters, shared Fuchsia total-task indicators, improved dialogs and resource
states, and expanded browser regression coverage.

## Features

### Dashboard

- Personalized productivity overview
- Project and task statistics
- Task status visualization
- Project completion tracking
- Upcoming and overdue deadlines

### Project Management

- Create, edit, and delete projects
- Organize related tasks
- Track project completion
- Search, filter, and sort projects

### Task Management

- Create, edit, and delete tasks
- Assign tasks to projects
- Organize tasks into project groups
- Manage task status and priority
- Track deadlines
- Complete and reopen tasks
- Search, filter, and sort tasks

### Daily Planner

- View overdue and due-today tasks
- Track daily task completion progress
- Create tasks with today's deadline
- Quickly reschedule tasks to today or tomorrow
- Manage daily priorities from a dedicated workspace

### Authentication

- Email and password authentication
- Google authentication
- Email verification
- Password recovery
- Protected application routes
- Secure session management

### Account Settings

- Profile management
- Account security
- Password management
- Account deletion

### User Experience

- Compact, responsive desktop, tablet, and mobile layouts
- Light, dark, and system theme preferences
- Consistent workspace navigation, task metadata, and semantic status colors
- Accessible forms and dialogs
- Keyboard navigation
- Loading and empty states
- API failure recovery
- Offline notifications

## Tech Stack

### Frontend

| Technology      | Purpose                       |
| --------------- | ----------------------------- |
| React           | User interface                |
| Vite            | Development and build tooling |
| React Router    | Client-side routing           |
| TanStack Query  | Server state management       |
| React Hook Form | Form management               |
| Zod             | Schema validation             |
| Tailwind CSS    | Styling                       |
| shadcn/ui       | UI components                 |
| Recharts        | Data visualization            |
| Firebase        | Authentication                |
| Playwright      | End-to-end testing            |
| axe-core        | Automated accessibility checks |
| next-themes     | Theme preferences              |
| Phosphor Icons  | Interface icons                |
| Sonner          | Notifications                  |

### Backend

| Technology         | Purpose                     |
| ------------------ | --------------------------- |
| Node.js            | JavaScript runtime          |
| Express            | REST API                    |
| TypeScript         | Type safety                 |
| Prisma ORM         | Database access             |
| PostgreSQL         | Relational database         |
| Neon               | Database hosting            |
| Firebase Admin SDK | Authentication verification |
| Zod                | Request validation          |
| Helmet             | HTTP security headers       |
| express-rate-limit | API rate limiting           |

### Infrastructure

| Service        | Purpose                     |
| -------------- | --------------------------- |
| GitHub         | Source control              |
| GitHub Actions | Continuous integration      |
| Render         | Backend hosting target  |
| Vercel         | Frontend hosting target |
| Neon           | PostgreSQL database         |
| Firebase       | Authentication              |

## Project Structure

```text
planboard/
├── .github/
│   ├── workflows/
│   │   └── ci.yml
│   └── dependabot.yml
├── api/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── prisma/
│   │   ├── routes/
│   │   ├── services/
│   │   └── workers/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── prisma7.config.ts
├── app/
│   ├── e2e/
│   ├── public/
│   ├── scripts/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── lib/
│   │   └── pages/
│   ├── .env.example
│   ├── package.json
│   ├── playwright.config.js
│   ├── vercel.json
│   └── vite.config.js
├── docs/
│   ├── accessibility.md
│   ├── api.md
│   ├── architecture.md
│   ├── deployment.md
│   ├── environment.md
│   ├── performance.md
│   ├── release-checklist.md
│   └── rollback.md
├── .gitignore
├── CHANGELOG.md
├── CONTRIBUTING.MD
├── LICENSE.md
├── README.md
└── SECURITY.md
```

## Getting Started

### Prerequisites

- Node.js 26
- npm
- Git
- PostgreSQL database
- Firebase project

### Clone the Repository

```bash
git clone https://github.com/agkgmyatdev/planboard.git

cd planboard
```

### Install Dependencies

Run from the repository root:

```bash
npm --prefix api ci
npm --prefix app ci
```

### Environment Configuration

Create environment files if they do not already exist.

```bash
cp -n api/.env.example api/.env
cp -n app/.env.example app/.env
```

Configure the required PostgreSQL and Firebase environment
variables before starting the application.

Firebase Admin credentials must be configured securely
outside the repository using Application Default Credentials.

See the [Environment Configuration Guide](docs/environment.md)
for detailed instructions.

### Generate Prisma Client

```bash
npm --prefix api run prisma:generate
```

### Verify Database Migrations

```bash
cd api

npx prisma validate --config prisma7.config.ts

npx prisma migrate status --config prisma7.config.ts

cd ..
```

Review the target database before applying migrations.

Never reset a shared or production database for local testing.

### Start the Backend

```bash
npm --prefix api run dev
```

Backend API:

http://localhost:4000

### Start the Frontend

Open another terminal.

```bash
npm --prefix app run dev
```

Frontend application:

http://localhost:5173

## Available Scripts

### Backend

Run from the `api` directory.

| Command                   | Description                |
| ------------------------- | -------------------------- |
| `npm run dev`             | Start development server   |
| `npm run build`           | Build the backend          |
| `npm start`               | Start the compiled backend |
| `npm run typecheck`       | Validate TypeScript        |
| `npm test`                | Run backend tests          |
| `npm run prisma:generate` | Generate Prisma client     |
| `npm run clean`           | Remove build output        |

### Frontend

Run from the `app` directory.

| Command                   | Description               |
| ------------------------- | ------------------------- |
| `npm run dev`             | Start development server  |
| `npm run build`           | Build frontend            |
| `npm run preview`         | Preview production build  |
| `npm run lint`            | Run ESLint                |
| `npm test`                | Run frontend unit tests   |
| `npm run build:analyze`   | Analyze production bundle |
| `npm run test:e2e`        | Run browser tests         |
| `npm run test:e2e:ui`     | Open Playwright UI        |
| `npm run test:e2e:headed` | Run visible browser tests |

## API Health

Check API availability:

```bash
curl http://localhost:4000/api/health
```

Check database readiness:

```bash
curl http://localhost:4000/api/ready
```

## Testing

### Backend

```bash
npm --prefix api run prisma:generate
npm --prefix api run typecheck
npm --prefix api test
npm --prefix api run build
```

### Frontend

```bash
npm --prefix app run lint
npm --prefix app test
```

For a local production build check with valid Firebase
configuration already present:

```bash
VITE_API_URL=https://api.example.com npm --prefix app run build
```

Replace the placeholder API URL with the actual HTTPS API
origin when preparing a deployment build.

### End-to-End Tests

Install the required browser:

```bash
cd app

npx playwright install chromium

cd ..
```

Run browser tests:

```bash
npm --prefix app run test:e2e
```

For local HTTP development configuration, run a build with
`npm --prefix app run build -- --mode development`. This does not validate
the production environment. Playwright uses a dedicated local Vite server
on port 4173 with mocked Firebase and API requests; stop other Vite
processes for this project before running the suite.

### Recorded v1.2.0 Testing Baseline

| Category | Result |
| --- | --- |
| ESLint | Passed |
| Frontend unit tests | 166/166 passed |
| Chromium E2E tests | 317/317 passed |
| Total frontend tests | 483 passed, 0 failed |
| Development-mode build | Passed |

The January 1, 2027 release preparation recorded these results on
the UI/UX V2 feature branch, with lint, unit tests, and a build repeated
after merging into develop. The E2E run took approximately 11.8 minutes
with one worker. CI results and live production verification are separate
release checks.

Mocked E2E tests do not replace live authentication,
database integration, or deployed-environment verification.

## Continuous Integration

GitHub Actions provides automated quality checks for both
the frontend and backend.

### API Quality Checks

- Dependency installation
- Prisma client generation
- TypeScript validation
- Backend tests
- Production build

### App Quality Checks

- Dependency installation
- ESLint validation
- Frontend unit tests
- Production build
- Playwright end-to-end tests

## Security

PlanBoard includes the following security controls:

- Firebase ID token verification
- Token revocation checks
- Verified email requirements
- User-scoped resource authorization
- Database-enforced resource ownership
- Environment variable validation
- HTTP security headers
- Restricted CORS configuration
- IP-based and user-based rate limiting
- Request body size limits
- Input validation
- Sensitive response cache protection
- Identity-scoped frontend query caches
- Session-aware mutation handling
- Recent authentication for sensitive operations

Never commit credentials, private keys, authentication
tokens, or real environment files.

See the [Security Policy](SECURITY.md) for more information.

## Documentation

- [System Architecture](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Environment Configuration](docs/environment.md)
- [Accessibility](docs/accessibility.md)
- [Performance](docs/performance.md)
- [Release Checklist](docs/release-checklist.md)
- [Deployment Guide](docs/deployment.md)
- [Rollback and Recovery](docs/rollback.md)
- [Frontend Developer Guide](app/README.md)
- [Changelog](CHANGELOG.md)
- [Contributing Guidelines](CONTRIBUTING.MD)
- [Security Policy](SECURITY.md)

## Development Workflow

| Branch      | Purpose                    |
| ----------- | -------------------------- |
| `main`      | Stable production releases |
| `staging`   | Pre-release validation     |
| `develop`   | Active development         |
| `feature/*` | Feature development        |
| `fix/*`     | Bug fixes                  |
| `hotfix/*`  | Critical production fixes  |
| `docs/*`    | Documentation updates      |
| `chore/*`   | Maintenance tasks          |

Changes flow through pull requests: feature/fix/docs branch → develop → staging → main.
Wait for **API Quality Checks** and **App Quality Checks** before merging.
Do not push directly to protected branches or bypass their rules.

Commit messages follow the Conventional Commits
specification.

## Deployment

Production hosting configuration (see the deployment runbook):

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL
- Authentication: Firebase

Production configuration, credentials, database migrations,
and hosting behavior must be verified before release.

## Project Status

Latest repository release tag: **[v1.2.0 — Compact Professional Workspace](https://github.com/agkgmyatdev/planboard/releases/tag/v1.2.0)** (January 1, 2027).

Public application: [planboard.from-mm.dev](https://planboard.from-mm.dev).

| Release | Highlights |
| --- | --- |
| v1.0.0 | Initial project and task management platform |
| v1.1.0 | Daily Planner |
| v1.2.0 | UI/UX V2 and expanded frontend regression tests |

The app and API package manifests at the v1.2.0 tag still declare
version 1.1.0. The Git tag identifies the product release; align package
metadata in a subsequent reviewed change without rewriting published tags.

Deployment status and live smoke-test results must be verified independently.

See [CHANGELOG.md](CHANGELOG.md) for notable changes.

## Contributing

Contributions are welcome.

Before submitting changes, review the
[Contributing Guidelines](CONTRIBUTING.MD).

## Author

**Aung Kaung Myat**

GitHub: [agkgmyatdev](https://github.com/agkgmyatdev)

## License

PlanBoard is licensed under the [MIT License](LICENSE.md).

Copyright © 2026 Aung Kaung Myat.
