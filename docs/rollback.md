# PlanBoard Rollback Guide

## Overview

This guide describes how to recover PlanBoard
from a failed production deployment.

The primary objective is to restore service
availability while protecting user data.

## 1. Rollback Triggers

Consider a rollback when a deployment causes:

- Backend startup failure.
- Persistent HTTP 500 or 503 responses.
- Database connection failure.
- Authentication failures.
- Broken project or task operations.
- Critical frontend rendering failures.
- Cross-account data exposure.
- Invalid production configuration.
- Serious security regressions.

## 2. Initial Incident Response

Before attempting recovery:

1. Stop further production deployments.
2. Record the affected Git commit.
3. Record the affected deployment identifiers.
4. Review sanitized application logs.
5. Identify the last known compatible release.
6. Determine whether database changes occurred.
7. Preserve database recovery options.
8. Determine whether credential rotation is required.

Do not expose tokens, passwords, database URLs,
or personal user information in incident logs.

For the initial production release, a compatible
previous deployment may not exist.

If no safe rollback target exists, restrict
public access until a verified fix is available.

## 3. Backend Rollback — Render

1. Open the Render Dashboard.
2. Select the PlanBoard API service.
3. Open the deployment history.
4. Identify a compatible successful deployment.
5. Confirm database schema compatibility.
6. Select Rollback if the deployment is eligible.
7. Review the rollback configuration.
8. Wait for the deployment to become healthy.
9. Verify health and readiness endpoints.
10. Verify authenticated API behavior.

A rollback does not automatically restore every
previous configuration value.

Review environment variables and credentials
before approving the recovered service.

Render automatic deployments remain disabled
after a rollback until explicitly re-enabled.

## 4. Frontend Rollback — Vercel

1. Open the Vercel Dashboard.
2. Select the PlanBoard project.
3. Open Deployments.
4. Identify an eligible production deployment.
5. Confirm compatibility with the backend.
6. Select Instant Rollback.
7. Confirm the rollback.
8. Verify the production domain.
9. Verify authentication and workspace behavior.

Rollback availability depends on the hosting
plan and deployment retention settings.

Do not delete known-good deployments that
may be required for production recovery.

A frontend rollback does not revert backend
configuration or database changes.

## 5. Database Recovery — Neon

Application rollbacks must not automatically
reverse database migrations.

Prefer keeping the current database schema
when it remains compatible with the restored
application version.

If database recovery is necessary:

1. Identify the affected Neon project and branch.
2. Identify the incident timestamp.
3. Verify the available recovery history window.
4. Preserve the current database state.
5. Create an isolated recovery branch.
6. Inspect and validate recovered data.
7. Verify Prisma migration compatibility.
8. Assess data changes made after the restore point.
9. Assess Firebase and database account consistency.
10. Obtain explicit approval before replacing
    production data.

A point-in-time restore may discard legitimate
changes made after the selected recovery point.

Never reset the live database as a routine
deployment rollback procedure.

## 6. Git Recovery

Keep the protected branch workflow intact.

Use a corrective pull request or a reviewed
revert commit to resolve the underlying issue.

Do not rewrite public branch history.

Never force-push development, staging,
or production branches during recovery.

Changes must pass the required CI checks
before being promoted again.

## 7. Post-rollback Verification

### Backend Health

```bash
curl -i --max-time 90 "$API_URL/api/health"

curl -i --max-time 90 "$API_URL/api/ready"
```

Both endpoints must return HTTP 200.

### Authentication

- Unauthenticated private requests return HTTP 401.
- Valid authenticated requests succeed.
- Invalid or expired sessions are rejected.
- Firebase configuration remains correct.
- CORS permits the intended frontend origin.

### Application

- Dashboard loads successfully.
- Projects and tasks load correctly.
- Approved test writes succeed.
- User data remains isolated.
- Frontend routes refresh correctly.
- No unexpected server errors occur.

Use disposable accounts and test records.

## 8. Incident Documentation

Record the following:

- Incident identifier.
- Detection time.
- Affected deployment.
- Affected Git commit.
- User impact.
- Root cause.
- Recovery actions.
- Database impact.
- Verification results.
- Preventive actions.

Do not claim recovery is complete until the
required verification checks pass.

## 9. Resume Production Deployments

Resume normal deployment operations only after:

- The underlying issue is fixed.
- Required CI checks pass.
- Database compatibility is confirmed.
- Production smoke testing passes.
- The recovered deployment is approved.
- Repository state matches the intended release.

Restore automatic deployment settings only
after explicit approval.

## References

- https://render.com/docs/rollbacks
- https://vercel.com/docs/instant-rollback
- https://neon.com/docs/postgres/backup-restore/branch-restore
