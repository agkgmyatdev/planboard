# PlanBoard

PlanBoard is a modern full-stack project and task management
web application designed to help users organize projects,
manage tasks, and track productivity.

## Features

- Dashboard and productivity overview
- Project management
- Task management
- Task filtering and sorting
- Project completion tracking
- Task priorities and due dates
- Email and password authentication
- Google authentication
- Email verification
- Password reset
- User profile management
- Account security settings
- Account deletion
- Light and dark themes
- Responsive web interface

## Tech Stack

### Frontend

- React
- Vite
- React Router
- TanStack Query
- React Hook Form
- Tailwind CSS
- shadcn/ui
- Firebase Authentication

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- Neon PostgreSQL
- Zod
- Firebase Admin SDK
- Helmet
- express-rate-limit

## Project Structure

```text
planboard/
├── .github/
├── api/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── prisma/
│   │   ├── routes/
│   │   ├── services/
│   │   └── workers/
│   ├── scripts/
│   └── tests/
├── app/
│   ├── public/
│   ├── scripts/
│   └── src/
│       ├── components/
│       ├── features/
│       ├── lib/
│       └── pages/
├── docs/
│   ├── architecture.md
│   ├── api.md
│   └── environment.md
├── README.md
├── CONTRIBUTING.md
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

Run from the project root:

```bash
npm --prefix api ci
npm --prefix app ci
```

### Environment Configuration

Create local environment files from the provided templates
if the files do not already exist:

```bash
cp -n api/.env.example api/.env
cp -n app/.env.example app/.env
```

Configure PostgreSQL and Firebase before starting
the application.

Firebase Admin credentials must be configured securely
outside the repository using Application Default Credentials.

See the [Environment Configuration Guide](docs/environment.md)
for more information.

### Generate Prisma Client

```bash
npm --prefix api run prisma:generate
```

The database must already contain the required schema.

Review migration status before applying database migrations.

### Start the Backend

Open a terminal from the project root:

```bash
npm --prefix api run dev
```

API: http://localhost:4000

### Start the Frontend

Open another terminal from the project root:

```bash
npm --prefix app run dev
```

Application: http://localhost:5173

## Available Scripts

### Backend

Run these commands from the `api` directory.

| Command                   | Description                |
| ------------------------- | -------------------------- |
| `npm run dev`             | Start development server   |
| `npm run build`           | Build the backend          |
| `npm start`               | Start the compiled backend |
| `npm run typecheck`       | Validate TypeScript        |
| `npm test`                | Run backend tests          |
| `npm run prisma:generate` | Generate Prisma Client     |
| `npm run clean`           | Remove build output        |

### Frontend

Run these commands from the `app` directory.

| Command                 | Description               |
| ----------------------- | ------------------------- |
| `npm run dev`           | Start development server  |
| `npm run build`         | Build the frontend        |
| `npm run preview`       | Preview production build  |
| `npm run lint`          | Run ESLint                |
| `npm test`              | Run frontend tests        |
| `npm run build:analyze` | Analyze production bundle |

## Quality Checks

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
npm --prefix app run build
```

## Documentation

- [System Architecture](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Environment Configuration](docs/environment.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)

## Development Workflow

| Branch      | Purpose                   |
| ----------- | ------------------------- |
| `main`      | Stable release branch     |
| `staging`   | Pre-release validation    |
| `develop`   | Active development        |
| `feature/*` | Feature development       |
| `fix/*`     | Bug fixes                 |
| `hotfix/*`  | Critical production fixes |

Commits follow the Conventional Commits specification.

## Security

PlanBoard includes the following security controls:

- Firebase ID token verification
- Token revocation checks
- Verified email requirements
- User-scoped resource authorization
- Environment variable validation
- HTTP security headers
- Restricted CORS configuration
- API rate limiting
- Request body size limits
- Input validation
- Sensitive response cache protection
- Recent authentication for sensitive operations

Never commit credentials, private keys, authentication
tokens, or local environment files.

See the [Security Policy](SECURITY.md) for more information.

## Deployment

Planned deployment infrastructure:

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL
- Authentication: Firebase

Deployment configuration must be reviewed and validated
before a production release.

## Project Status

PlanBoard is currently under active development.

## Author

**Aung Kaung Myat**

GitHub: [agkgmyatdev](https://github.com/agkgmyatdev)
