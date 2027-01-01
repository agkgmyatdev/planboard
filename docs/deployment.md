# PlanBoard Deployment Guide

## Overview

This guide describes the production deployment
procedure for PlanBoard.

## Production Infrastructure

| Component              | Platform                |
| ---------------------- | ----------------------- |
| Source control         | GitHub                  |
| Continuous integration | GitHub Actions          |
| Frontend               | Vercel                  |
| Backend                | Render                  |
| Database               | Neon PostgreSQL         |
| Authentication         | Firebase Authentication |

## Branch Strategy

| Branch  | Purpose                      |
| ------- | ---------------------------- |
| develop | Active development           |
| staging | Release candidate validation |
| main    | Production source code       |

Changes must pass automated quality checks
before promotion to production. Use pull requests from develop to staging
and staging to main; required API and App Quality Checks must pass.
Do not push directly to protected branches.

The staging branch is used for release validation
and does not require a separate hosted environment.

## 1. Pre-deployment Requirements

- Review the release checklist.
- Confirm that all required CI checks pass.
- Confirm that the production commit is approved.
- Verify production environment variables.
- Verify Firebase project configuration.
- Verify the intended Neon database.
- Review database migrations.
- Confirm database recovery options.
- Confirm backend and frontend compatibility.
- Prevent premature automatic production deployments.

Never commit credentials, database passwords,
Firebase Admin keys, or actual environment files.

## 2. Production Deployment Order

1. Prepare Neon PostgreSQL.
2. Prepare Firebase Authentication.
3. Review and apply pending database migrations.
4. Deploy the backend to Render.
5. Verify backend health and readiness.
6. Deploy the frontend to Vercel.
7. Verify frontend and API integration.
8. Complete production smoke testing.
9. Approve the stable release.

## 3. Database Preparation

Use the intended Neon project, database, and branch.

Configure the pooled connection for application
queries and the direct connection for migrations.

Verify the Prisma schema and migration status.

Run from the api directory:

```bash
npx --no-install prisma validate \
  --config prisma7.config.ts

npx --no-install prisma migrate status \
  --config prisma7.config.ts
```

Confirm that the configured connection targets
the intended production database before continuing.

If migrations are pending, review their SQL,
compatibility, and recovery requirements first.

After explicit approval, apply pending migrations:

```bash
npx --no-install prisma migrate deploy \
  --config prisma7.config.ts
```

Use an approved migration environment.

Migration status alone does not guarantee that
the database is free from schema drift.

Never run the following against production:

- prisma migrate dev
- prisma migrate reset
- prisma db push

Do not execute migrations automatically during
every application build or startup.

## 4. Firebase Preparation

Verify the following Firebase configuration:

- Correct Firebase project.
- Email and password authentication.
- Google authentication.
- Authorized frontend domains.
- Email verification template.
- Password reset template.
- Valid Firebase Admin credentials.
- Matching frontend and backend project IDs.

Firebase Admin credentials must remain server-side.

Previously exposed service account keys must
be revoked and replaced.

## 5. Backend Deployment — Render

### Service Configuration

| Setting           | Value                                 |
| ----------------- | ------------------------------------- |
| Service type      | Web Service                           |
| Service name      | planboard-api                         |
| Runtime           | Node                                  |
| Branch            | main                                  |
| Root directory    | api                                   |
| Build command     | npm ci --include=dev && npm run build |
| Start command     | npm start                             |
| Health check path | /api/ready                            |
| Auto-deploy       | Off during initial release            |

Use the approved production commit.

### Environment Variables

Use api/.env.production.example as the template.

| Variable                       | Production value                 |
| ------------------------------ | -------------------------------- |
| NODE_ENV                       | production                       |
| APP_ENV                        | production                       |
| NODE_VERSION                   | 26.15.0                          |
| PORT                           | 10000                            |
| TRUST_PROXY_HOPS               | Verified proxy hop count         |
| CLIENT_URL                     | Production frontend HTTPS origin |
| DATABASE_URL                   | Neon pooled connection           |
| DIRECT_DATABASE_URL            | Neon direct connection           |
| DB_POOL_MAX                    | 5                                |
| DB_CONNECTION_TIMEOUT_MS       | 10000                            |
| DB_IDLE_TIMEOUT_MS             | 30000                            |
| FIREBASE_PROJECT_ID            | Actual Firebase project ID       |
| GOOGLE_APPLICATION_CREDENTIALS | /etc/secrets/firebase-admin.json |
| ACCOUNT_DELETION_ENABLED       | false initially                  |

Replace all placeholders with the intended
production configuration.

### Firebase Admin Secret

Configure Firebase Admin credentials securely.

When using service account credentials,
create a Render Secret File named:

```text
firebase-admin.json
```

Configure its runtime path:

```text
/etc/secrets/firebase-admin.json
```

Never store the service account file in GitHub
or expose it to the frontend.

### Trusted Proxy Configuration

Verify the real production proxy chain before
setting TRUST_PROXY_HOPS.

Previous Render diagnostics observed three proxy
hops, but the topology must be verified again
for the actual production service.

Do not blindly trust all forwarded IP headers.

Incorrect proxy configuration may cause shared
rate limits or client IP spoofing.

Do not approve public release until the production
rate-limit identity is verified.

### Database Migrations

For services without a pre-deploy command,
apply reviewed migrations separately before
deploying the backend.

Do not place destructive database operations
in the build or start command.

### Backend Verification

Set API_URL to the actual deployed backend origin.

```bash
API_URL="https://planboard-api.onrender.com"

curl -i --max-time 90 "$API_URL/api/health"

curl -i --max-time 90 "$API_URL/api/ready"

curl -i --max-time 90 "$API_URL/api/projects"
```

Expected results:

| Endpoint                                 | Expected status |
| ---------------------------------------- | --------------- |
| GET /api/health                          | 200             |
| GET /api/ready                           | 200             |
| GET /api/projects without authentication | 401             |

Also verify authenticated API requests,
CORS behavior, rate limiting, and runtime logs.

## 6. Frontend Deployment — Vercel

### Project Configuration

| Setting           | Value                |
| ----------------- | -------------------- |
| Project name      | planboard            |
| Framework         | Vite                 |
| Production branch | main                 |
| Root directory    | app                  |
| Node.js version   | 26.x                 |
| Install command   | npm ci --include=dev |
| Build command     | npm run build        |
| Output directory  | dist                 |

The frontend deployment configuration is
maintained in app/vercel.json.

Connect or activate production deployment only
after the release candidate is approved.

### Environment Variables

Use app/.env.production.example as the template.

- VITE_API_URL
- VITE_FIREBASE_API_KEY
- VITE_FIREBASE_AUTH_DOMAIN
- VITE_FIREBASE_PROJECT_ID
- VITE_FIREBASE_APP_ID

VITE_API_URL must contain the backend HTTPS
origin without the /api suffix.

VITE\_ variables are included in the frontend
bundle and must not contain server secrets.

Do not configure preview deployments to use
production data without explicit authorization.

### Domain Configuration

- Configure the intended production frontend domain.
- Verify DNS configuration.
- Verify HTTPS availability.
- Match the backend CLIENT_URL exactly.
- Add the domain to Firebase Authorized Domains.
- Verify direct navigation and SPA route refreshes.

## 7. Production Smoke Testing

Verify the following using disposable test accounts:

### Authentication

- Registration.
- Email verification.
- Email and password sign-in.
- Google sign-in.
- Password recovery.
- Sign-out.
- Protected route access.

### Workspace

- Dashboard and Today Planner (including completion and rescheduling).
- Project creation, editing, and deletion.
- Task creation, editing, and deletion.
- Task completion and reopening.
- Search and filtering.
- Project progress calculation.

### Account Settings

- Profile updates.
- Password changes.
- Recent authentication requirements.
- Account deletion in a controlled test.

Account deletion must remain disabled until
its complete workflow and pending jobs
have been reviewed.

Test account deletion only with disposable
accounts and approved test data.

### Security and Accessibility

- Cross-account data isolation.
- CORS configuration.
- Rate-limit behavior.
- Sensitive response cache protection.
- HTTPS and security headers.
- Desktop and mobile layouts.
- Keyboard navigation.
- Dialog focus management.
- Screen reader announcements.
- Error and network recovery.

## 8. Release Approval

Record the following release information:

- Git commit SHA.
- Render deployment identifier.
- Vercel deployment identifier.
- Database migration status.
- Production smoke-test results.
- Outstanding issues.
- Release approval date.

Create a new versioned Git tag and GitHub Release
only after release-blocking checks pass.

## 9. Rollback

If deployment fails, follow the
[Rollback Guide](rollback.md).

## References

- https://render.com/docs/deploys
- https://render.com/docs/monorepo-support
- https://render.com/docs/health-checks
- https://vercel.com/docs/git
- https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production
