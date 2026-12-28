# Environment Configuration

## Overview

PlanBoard uses environment variables to configure the
frontend, backend, PostgreSQL database, and Firebase
authentication services.

Environment values must be managed outside source code.

## Environment Files

| File               | Purpose                         |
| ------------------ | ------------------------------- |
| `api/.env`         | Local backend configuration     |
| `api/.env.example` | Backend configuration template  |
| `app/.env`         | Local frontend configuration    |
| `app/.env.example` | Frontend configuration template |

Actual environment files must never be committed.

Only public configuration templates should be tracked.

## Application Environments

PlanBoard separates the Node.js runtime environment
from the application deployment environment.

| APP_ENV     | NODE_ENV    |
| ----------- | ----------- |
| development | development |
| test        | test        |
| staging     | production  |
| production  | production  |

`APP_ENV` explicitly identifies the deployment environment.

`NODE_ENV` identifies the Node.js runtime mode.

Invalid environment combinations are rejected at startup.

## Backend Configuration

### Local Environment Template

File: `api/.env.example`

```dotenv
# Application
NODE_ENV=development
APP_ENV=development

PORT=4000
TRUST_PROXY_HOPS=0

# Frontend origin
CLIENT_URL=http://localhost:5173

# PostgreSQL database
DATABASE_URL="postgresql://user:password@host-pooler.example.com/dbname?sslmode=verify-full"

DIRECT_DATABASE_URL=

# PostgreSQL connection pool
DB_POOL_MAX=5
DB_CONNECTION_TIMEOUT_MS=10000
DB_IDLE_TIMEOUT_MS=30000

# Firebase Authentication
FIREBASE_PROJECT_ID=your-project-id

# Account deletion
ACCOUNT_DELETION_ENABLED=false
```

### Backend Variables

| Variable                   | Required | Default               |
| -------------------------- | -------- | --------------------- |
| `NODE_ENV`                 | No       | development           |
| `APP_ENV`                  | Yes      | None                  |
| `PORT`                     | No       | 4000                  |
| `CLIENT_URL`               | Yes      | None                  |
| `DATABASE_URL`             | Yes      | None                  |
| `DIRECT_DATABASE_URL`      | No       | DATABASE_URL fallback |
| `DB_POOL_MAX`              | No       | 5                     |
| `DB_CONNECTION_TIMEOUT_MS` | No       | 10000                 |
| `DB_IDLE_TIMEOUT_MS`       | No       | 30000                 |
| `FIREBASE_PROJECT_ID`      | Yes      | None                  |
| `TRUST_PROXY_HOPS`         | No       | 0                     |
| `ACCOUNT_DELETION_ENABLED` | No       | false                 |

### Environment Validation

The backend validates its environment configuration
using Zod.

Invalid configuration prevents the application
from starting.

Environment validation errors identify invalid variable
names without exposing their values.

### Database Connection Pool

| Variable                   | Minimum | Maximum | Unit         |
| -------------------------- | ------- | ------- | ------------ |
| `DB_POOL_MAX`              | 1       | 20      | Connections  |
| `DB_CONNECTION_TIMEOUT_MS` | 1000    | 30000   | Milliseconds |
| `DB_IDLE_TIMEOUT_MS`       | 1000    | 120000  | Milliseconds |

These settings apply per API process.

## PostgreSQL Configuration

PlanBoard uses Neon PostgreSQL through Prisma ORM.

`DATABASE_URL` is used for application database access.

`DIRECT_DATABASE_URL`, when configured, is preferred
by the Prisma configuration for CLI database operations.

Review the target database before running migrations.

Generate Prisma Client:

```bash
cd api
npm run prisma:generate
```

Check migration status:

```bash
npx prisma migrate status --config prisma7.config.ts
```

Applying migrations requires a reviewed migration plan
and confirmation of the intended database.

Never reset or erase a shared database for local testing.

## Firebase Admin Configuration

The backend initializes Firebase Admin using
Application Default Credentials.

The Firebase project must match `FIREBASE_PROJECT_ID`.

For local development, credentials may be supplied
through an existing authorized credential configuration.

If using a service account credential file, keep the
file outside the Git repository.

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/absolute/path/to/service-account.json"
```

Never commit the service account credential file.

Do not expose Firebase Admin credentials to the frontend.

## Frontend Configuration

File: `app/.env.example`

```dotenv
VITE_API_URL=http://localhost:4000

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

### Frontend Variables

| Variable                    | Description                         |
| --------------------------- | ----------------------------------- |
| `VITE_API_URL`              | Backend base URL                    |
| `VITE_FIREBASE_API_KEY`     | Firebase web API key                |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase authentication domain      |
| `VITE_FIREBASE_PROJECT_ID`  | Firebase project identifier         |
| `VITE_FIREBASE_APP_ID`      | Firebase web application identifier |

The frontend and backend must use the intended
Firebase project.

### API Base URL

Development:

```dotenv
VITE_API_URL=http://localhost:4000
```

Do not include the `/api` suffix because API endpoint
paths already include it.

### Public Configuration

Variables prefixed with `VITE_` are included in
the client application.

Never place database passwords, service account keys,
private tokens, or other server-side secrets in them.

## CORS Configuration

`CLIENT_URL` must contain a valid frontend origin.

Development example:

```dotenv
CLIENT_URL=http://localhost:5173
```

Production example:

```dotenv
CLIENT_URL=https://app.example.com
```

Staging and production configurations require HTTPS.

Origins must not contain credentials, URL paths,
query parameters, or fragments.

## Trusted Proxy Configuration

For direct local development:

```dotenv
TRUST_PROXY_HOPS=0
```

The backend accepts integer values from 0 to 10.

Deployment-specific proxy settings must be verified
against the actual request path.

Do not copy a proxy hop count into production without
validating client IP identification and forwarded headers.

## Account Deletion

Account deletion is disabled by default.

```dotenv
ACCOUNT_DELETION_ENABLED=false
```

Enable account deletion only after verifying its workflow,
background processing, and operational safeguards.

Account deletion must remain disabled during ordinary
development using shared infrastructure.

## Deployment Configuration

### Staging

```dotenv
NODE_ENV=production
APP_ENV=staging
CLIENT_URL=https://staging.example.com
ACCOUNT_DELETION_ENABLED=false
```

### Production

```dotenv
NODE_ENV=production
APP_ENV=production
CLIENT_URL=https://app.example.com
ACCOUNT_DELETION_ENABLED=false
```

The production configuration shown is a safe starting
template, not the final deployment configuration.

Configure database credentials, Firebase credentials,
frontend origins, ports, and trusted proxy settings
for the actual hosting environment.

## Local Verification

Start the backend:

```bash
npm --prefix api run dev
```

Check API health:

```bash
curl http://localhost:4000/api/health
```

Check database readiness:

```bash
curl http://localhost:4000/api/ready
```

Start the frontend:

```bash
npm --prefix app run dev
```

## Git Safety

Verify that local environment files are ignored:

```bash
git check-ignore -v api/.env app/.env
```

Verify that only environment templates are tracked:

```bash
git ls-files | grep -E '(^|/)\.env($|\.)'
```

Never commit:

- Database connection credentials
- Firebase Admin private keys
- Service account credential files
- Authentication tokens
- Diagnostic tokens
- Local environment files

## Development Infrastructure

The current development workflow reuses the existing
Neon database and Firebase project.

Use dedicated test accounts and test records.

Do not modify or delete unrelated application data.

Separate infrastructure may be introduced later
if required for safe integration or staging validation.
