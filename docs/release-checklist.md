# PlanBoard Release Checklist

This checklist defines the requirements for preparing,
validating, deploying, and releasing PlanBoard.

## Release Information

| Item                   | Details                            |
| ---------------------- | ---------------------------------- |
| Application            | PlanBoard                          |
| Target version         | v1.2.1                             |
| Release type           | Authentication compatibility patch |
| Release status         | Tagged; live checks to be recorded |
| Backend hosting        | Render                             |
| Frontend hosting       | Vercel                             |
| Database               | Neon PostgreSQL                    |
| Authentication         | Firebase Authentication            |
| Source control         | GitHub                             |
| Continuous integration | GitHub Actions                     |

## v1.2.1 Verification Record

| Item                | Details                             |
| ------------------- | ----------------------------------- |
| Version             | v1.2.1                              |
| Release type        | Patch                               |
| Release name        | Authentication Compatibility Update |
| Git tag date        | 2027-01-02                          |
| Tagged commit       | `321960b`                           |
| App version         | 1.2.1                               |
| API version         | 1.2.1                               |
| Database migrations | No new migrations in this patch     |
| Release status      | Tagged; live checks to be recorded  |

### Development and Git Workflow

- [x] Implement embedded browser detection.
- [x] Implement the browser compatibility notice and clipboard fallback.
- [x] Protect Google sign-in and reauthentication operations.
- [x] Add authentication compatibility regression test cases.
- [x] Align frontend and backend package versions to 1.2.1.
- [x] Merge authentication fixes into develop (PR #44).
- [x] Merge release preparation into develop (PR #47).
- [x] Promote develop to staging (PR #48).
- [x] Promote staging to main (PR #49).
- [x] Create local Git tag v1.2.1 at commit `321960b`.

### Production Verification

- [ ] Record API and App Quality Checks results.
- [ ] Confirm Vercel production deployment and commit.
- [ ] Confirm Render production deployment and commit.
- [ ] Verify API health, readiness, and unauthenticated access protection.
- [ ] Verify Google authentication in regular browsers.
- [ ] Verify Facebook, Instagram, and Messenger in-app browser guidance on real devices.
- [ ] Verify clipboard success and manual copying fallback.
- [ ] Verify email and password authentication.
- [ ] Verify Google reauthentication for password setup and account deletion using disposable test accounts.
- [ ] Confirm GitHub Release publication.
- [ ] Record production approval.

### Post-Release Maintenance

- [ ] Monitor production authentication errors and API availability.
- [ ] Monitor user feedback and newly reported bugs.
- [ ] Review dependency and security updates.

The repository tag does not prove production deployment or release publication.
Simulated browser regression tests do not prove real-device Google OAuth compatibility.

## v1.2.0 Verification Record

- [x] UI/UX V2 feature implementation and merge into develop.
- [x] Frontend lint, 166 unit tests, and 317 Chromium E2E tests passed.
- [x] Development-mode build passed.
- [x] Pull requests merged from develop to staging and staging to main.
- [x] Repository tag v1.2.0 exists at commit `6bf6e0e` (2027-01-01).
- [ ] Record live production deployment, CI, and smoke-test evidence.

Earlier audit and benchmark tables below describe historical baselines,
not new measurements for v1.2.0 or v1.2.1.

Unchecked items remain release verification requirements.
A Git tag does not prove deployment success.

## 1. Development

- [x] Implement authentication.
- [x] Implement email and password registration.
- [x] Implement Google authentication.
- [x] Implement email verification.
- [x] Implement verification email resend.
- [x] Improve verification email toast messages.
- [x] Implement password recovery.
- [x] Implement user account settings.
- [x] Implement account deletion.
- [x] Implement project management.
- [x] Implement task management.
- [x] Implement productivity dashboard.
- [x] Implement Today Planner and rescheduling.
- [x] Implement compact UI/UX V2 and theme-aware workspace.
- [x] Implement searching, filtering, and sorting.
- [x] Implement light and dark themes.
- [x] Implement responsive layouts.
- [x] Implement loading, error, and empty states.
- [x] Implement network error recovery.
- [x] Implement offline status notifications.

## 2. Security

- [x] Implement Firebase ID token verification.
- [x] Require verified email addresses.
- [x] Implement resource ownership validation.
- [x] Implement request validation.
- [x] Implement secure HTTP headers.
- [x] Implement restricted CORS.
- [x] Implement API rate limiting.
- [x] Implement authenticated user rate limiting.
- [x] Implement session-scoped frontend caches.
- [x] Prevent private API response caching.
- [x] Protect account deletion operations.
- [x] Require recent authentication for sensitive operations.
- [x] Sanitize API error responses.
- [x] Protect environment files from source control.
- [x] Complete release candidate dependency security audits.
- [ ] Repeat dependency security audits before production release.
- [ ] Verify production trusted proxy configuration.
- [ ] Verify production credentials.
- [ ] Verify production rate-limit behavior.

### Dependency Security Audit Baseline

| Audit                            | Known vulnerabilities |
| -------------------------------- | --------------------- |
| Backend dependencies             | 0                     |
| Backend production dependencies  | 0                     |
| Frontend dependencies            | 0                     |
| Frontend production dependencies | 0                     |

The recorded audit results apply to the dependency
versions installed when the audits were performed.

Review dependency upgrades independently and run applicable
security and regression checks before promoting them to a release.

## 3. Performance

- [x] Configure database connection pooling.
- [x] Optimize authentication and account synchronization.
- [x] Add database query indexes.
- [x] Implement route-based code splitting.
- [x] Lazy-load dashboard charts.
- [x] Optimize frontend query caching.
- [x] Analyze JavaScript bundle sizes.
- [x] Benchmark local API endpoints.
- [ ] Measure deployed API response times.
- [ ] Review production cold-start behavior.
- [ ] Review deployed frontend performance.

### Local API Performance Baseline

| Endpoint          | Median response time |
| ----------------- | -------------------- |
| GET /api/health   | 3 ms                 |
| GET /api/ready    | 2 ms                 |
| GET /api/auth/me  | 571 ms               |
| GET /api/projects | 601 ms               |
| GET /api/tasks    | 707 ms               |

These results represent local measurements and
do not guarantee equivalent production performance.

## 4. Accessibility

- [x] Implement semantic heading structure.
- [x] Implement accessible form labels.
- [x] Implement keyboard navigation.
- [x] Implement accessible dialogs.
- [x] Implement dialog focus trapping.
- [x] Implement dialog focus restoration.
- [x] Implement accessible status announcements.
- [x] Implement descriptive browser page titles.
- [x] Improve dialog reflow at enlarged text sizes.
- [x] Improve semantic color contrast.
- [x] Improve input boundary contrast.
- [x] Implement reduced-motion support.
- [x] Improve forced-colors focus indicators.
- [x] Audit desktop pages.
- [x] Audit mobile pages.
- [x] Audit workspace dialog states.
- [x] Perform keyboard navigation testing.
- [x] Perform initial screen reader testing.
- [x] Integrate axe-core accessibility testing.
- [x] Complete the 74-test axe-core baseline.
- [x] Implement additional accessibility remediation.
- [x] Document accessibility audit results.
- [ ] Confirm final regression results on the release candidate.
- [ ] Confirm outstanding manual-review findings.
- [ ] Confirm updated screen reader announcements.
- [ ] Complete production accessibility verification.

### Lighthouse Accessibility Baseline

| Page            | Desktop | Mobile |
| --------------- | ------- | ------ |
| Login           | 100     | 100    |
| Register        | 100     | 100    |
| Forgot Password | 100     | 100    |
| Dashboard       | 100     | 100    |
| Projects        | 100     | 100    |
| Tasks           | 100     | 100    |
| Settings        | 100     | 100    |

### Dialog Accessibility Baseline

| Dialog         | Desktop | Mobile |
| -------------- | ------- | ------ |
| Create Project | 23/23   | 23/23  |
| Edit Project   | 23/23   | 23/23  |
| Delete Project | 21/21   | 21/21  |
| Create Task    | 23/23   | 23/23  |
| Edit Task      | 23/23   | 23/23  |
| Delete Task    | 21/21   | 21/21  |
| Delete Account | 23/23   | 23/23  |

Dialog results represent passed automated checks,
not percentage-based Lighthouse scores.

### Axe-core Accessibility Baseline

| Metric                   | Result   |
| ------------------------ | -------- |
| Test cases               | 74       |
| Passed tests             | 74       |
| Failed tests             | 0        |
| Automated violations     | 0        |
| Browser                  | Chromium |
| Verified baseline commit | 6e5b73b  |

Additional accessibility remediation was implemented
in commit c3917bf.

### Manual Accessibility Testing

Initial manual testing included:

- Keyboard navigation.
- Logical focus order.
- Dialog focus trapping.
- Dialog focus restoration.
- Screen reader navigation.
- Form validation feedback.
- Desktop and mobile interactions.

Screen reader environment:

| Component        | Value  |
| ---------------- | ------ |
| Screen reader    | Orca   |
| Browser          | Chrome |
| Operating system | Ubuntu |

Final verification must cover the release candidate,
rather than relying only on historical results.

Automated accessibility results do not establish
full WCAG 2.2 Level AA conformance.

See [Accessibility Documentation](accessibility.md)
for detailed findings and testing limitations.

## 5. Automated Testing

- [x] Implement backend unit tests.
- [x] Implement API security regression tests.
- [x] Implement frontend unit tests.
- [x] Implement session isolation tests.
- [x] Implement authentication form tests.
- [x] Implement protected route tests.
- [x] Implement project CRUD tests.
- [x] Implement project filtering tests.
- [x] Implement task CRUD tests.
- [x] Implement task filtering tests.
- [x] Implement settings tests.
- [x] Implement API failure recovery tests.
- [x] Implement workspace session tests.
- [x] Implement accessibility regression tests.
- [x] Complete Chromium end-to-end test suite.
- [x] Complete repeated end-to-end stability tests.
- [ ] Complete final clean-install verification.
- [ ] Verify final backend type checking.
- [ ] Verify final frontend linting.
- [ ] Verify final backend unit test results.
- [ ] Verify final frontend unit test results.
- [ ] Verify final backend production build.
- [ ] Verify final frontend production build.
- [ ] Verify final end-to-end test results.
- [ ] Verify successful GitHub Actions checks.

### Frontend Unit Testing Baseline

Recorded for v1.2.0 release preparation.

| Metric       | Result |
| ------------ | ------ |
| Total tests  | 166    |
| Passed tests | 166    |
| Failed tests | 0      |

### End-to-End Testing Baseline

| Metric                               | Result   |
| ------------------------------------ | -------- |
| Original unique test cases           | 70       |
| Initial successful run               | 70/70    |
| Repeated stability run               | 210/210  |
| Final successful baseline run        | 70/70    |
| Total successful baseline executions | 350/350  |
| Browser                              | Chromium |

The table above records the original historical baseline.

The v1.2.0 release preparation subsequently recorded:

| Metric                    | Result       |
| ------------------------- | ------------ |
| Unique Chromium E2E cases | 317          |
| Passed                    | 317          |
| Failed                    | 0            |
| Duration                  | 11.8 minutes |
| Workers                   | 1            |

All 98 axe-core page/dialog/menu scans are included in the 317 tests.

The final release candidate must pass the complete current test suite.

Automated browser tests do not replace real production
authentication, database, and deployment smoke tests.

### v1.2.1 Authentication Regression Coverage

| Category                                | Test cases |
| --------------------------------------- | ---------- |
| Embedded browser detection              | 11         |
| Google popup policy                     | 6          |
| Firebase error sanitization             | 4          |
| Embedded browser login and registration | 6          |
| Standard browser login and registration | 4          |
| Clipboard handling                      | 3          |
| Email validation regression             | 1          |
| Total additional cases                  | 35         |

These figures describe added test coverage,
not independently verified passing release results.

## 6. Documentation

- [x] Add project README.
- [x] Add architecture documentation.
- [x] Add API documentation.
- [x] Add environment documentation.
- [x] Add accessibility documentation.
- [x] Add performance documentation.
- [x] Add contribution guidelines.
- [x] Add security policy.
- [x] Add changelog.
- [x] Add MIT license.
- [x] Add release checklist.
- [x] Add deployment documentation.
- [x] Add rollback instructions.
- [ ] Complete final documentation review.

### Documentation References

- [System Architecture](architecture.md)
- [REST API Reference](api.md)
- [Environment Configuration](environment.md)
- [Accessibility](accessibility.md)
- [Performance](performance.md)
- [Deployment Guide](deployment.md)
- [Rollback Guide](rollback.md)

## 7. Repository Management

- [x] Create development branch.
- [x] Create staging branch.
- [x] Configure continuous integration workflow.
- [x] Merge accessibility remediation into develop.
- [x] Merge release preparation into develop.
- [x] Restore complete release checklist.
- [x] Merge verification email toast improvement.
- [x] Complete initial develop-to-staging promotion.
- [ ] Verify development branch protection.
- [ ] Verify staging branch protection.
- [ ] Verify main branch protection.
- [ ] Verify required status checks.
- [ ] Merge deployment documentation into develop.
- [ ] Promote final develop changes to staging.
- [ ] Validate the final release candidate.
- [ ] Promote staging to main.

### Branch Strategy

| Branch  | Purpose                      |
| ------- | ---------------------------- |
| develop | Active development           |
| staging | Release candidate validation |
| main    | Production source code       |

### Promotion Workflow

Feature or documentation branch
-> develop
-> staging
-> main
-> Production deployment

Changes must pass the required API Quality Checks and App Quality Checks
before promotion.

Use pull requests, not direct pushes to protected branches.

Temporary branches may be removed after
their changes have been successfully merged.

Keep develop, staging, and main permanently.

## 8. Database Preparation

- [x] Configure Neon PostgreSQL.
- [x] Configure Prisma ORM.
- [x] Implement database connection pooling.
- [x] Prepare database migrations.
- [x] Validate the local Prisma schema.
- [x] Verify existing database migration status.
- [x] Verify local database readiness endpoint.
- [x] Remove reported temporary database test users.
- [ ] Verify the intended production Neon database.
- [ ] Verify production pooled database connection.
- [ ] Verify production direct database connection.
- [ ] Review production migration history.
- [ ] Verify final production migration status.
- [ ] Confirm database recovery strategy.
- [ ] Verify matching Firebase account cleanup.
- [ ] Verify production database readiness endpoint.

### Database Validation Baseline

| Check                             | Result     |
| --------------------------------- | ---------- |
| Prisma schema                     | Valid      |
| Existing migrations               | 7          |
| Checked database migration status | Up to date |
| Local API health endpoint         | HTTP 200   |
| Local API readiness endpoint      | HTTP 200   |

Verify the actual production database connection
before executing any migration.

Use reviewed production migrations only.

Never reset the production database as part
of a normal deployment.

## 9. Firebase Preparation

- [x] Integrate Firebase Authentication.
- [x] Integrate Firebase Admin SDK.
- [x] Implement email and password authentication.
- [x] Implement Google authentication.
- [x] Implement email verification.
- [x] Implement password reset.
- [x] Implement authentication token revocation checks.
- [ ] Verify production Firebase project configuration.
- [ ] Verify production authorized domains.
- [ ] Verify production Firebase Admin credentials.
- [ ] Verify production email and password authentication.
- [ ] Verify production Google authentication.
- [ ] Verify production email verification.
- [ ] Verify production password reset.
- [ ] Verify production token revocation behavior.

Firebase configuration must match across
the backend and frontend.

Firebase Admin credentials must remain private
and must never be committed to source control.

## 10. Backend Deployment

### Platform

Render Web Service

### Deployment Configuration

| Setting           | Value                                 |
| ----------------- | ------------------------------------- |
| Service name      | planboard-api                         |
| Runtime           | Node                                  |
| Production branch | main                                  |
| Root directory    | api                                   |
| Build command     | npm ci --include=dev && npm run build |
| Start command     | npm start                             |
| Health check path | /api/ready                            |

### Deployment Checklist

- [x] Prepare production environment template.
- [x] Prepare backend production build scripts.
- [x] Implement health endpoint.
- [x] Implement database readiness endpoint.
- [x] Implement graceful server shutdown.
- [x] Document backend deployment procedure.
- [ ] Configure Render web service.
- [ ] Configure production environment variables.
- [ ] Configure secure Firebase Admin credentials.
- [ ] Configure build command.
- [ ] Configure start command.
- [ ] Verify Node.js runtime version.
- [ ] Configure trusted proxy settings.
- [ ] Configure health check endpoint.
- [ ] Review and apply pending database migrations.
- [ ] Verify successful backend deployment.
- [ ] Verify deployed Git commit.
- [ ] Review runtime logs.
- [ ] Verify health and readiness endpoints.
- [ ] Verify unauthenticated API requests.
- [ ] Verify authenticated API requests.
- [ ] Verify production rate-limit headers.

For initial account deletion rollout, keep deletion disabled
until the controlled production verification procedure is approved.

Review the current feature configuration before changing it.

## 11. Frontend Deployment

### Platform

Vercel

### Deployment Configuration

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

### Deployment Checklist

- [x] Prepare production environment template.
- [x] Configure vercel.json.
- [x] Configure SPA routing rules.
- [x] Configure production security headers.
- [x] Implement frontend environment validation.
- [x] Document frontend deployment procedure.
- [ ] Configure Vercel project.
- [ ] Configure production environment variables.
- [ ] Verify production API URL.
- [ ] Verify Firebase client configuration.
- [ ] Verify build and output settings.
- [ ] Verify production SPA routing.
- [ ] Verify production security headers.
- [ ] Configure production domain.
- [ ] Verify HTTPS.
- [ ] Verify successful frontend deployment.
- [ ] Verify deployed Git commit.
- [ ] Verify frontend and API integration.

## 12. Production Smoke Testing

Use disposable test accounts and test records.

### Authentication

- [ ] Verify registration.
- [ ] Verify email verification.
- [ ] Verify verification email toast message.
- [ ] Verify verification email resend.
- [ ] Verify email and password sign-in.
- [ ] Verify Google sign-in.
- [ ] Verify password recovery.
- [ ] Verify sign-out.
- [ ] Verify protected routes.
- [ ] Verify session expiration handling.

### Embedded Browser Compatibility

- [ ] Verify Facebook in-app browser detection.
- [ ] Verify Instagram in-app browser detection.
- [ ] Verify Messenger in-app browser detection.
- [ ] Verify compatibility notices on Login and Register.
- [ ] Verify Copy PlanBoard link action.
- [ ] Verify manual copying fallback.
- [ ] Verify regular browser Google sign-in.
- [ ] Verify Google reauthentication protection.

### Dashboard

- [ ] Verify dashboard statistics.
- [ ] Verify project progress.
- [ ] Verify task status visualization.
- [ ] Verify deadline indicators.
- [ ] Verify dashboard empty states.

### Today Planner

- [ ] Verify overdue, due-today, and completed groups.
- [ ] Verify daily completion progress.
- [ ] Verify task creation with today's deadline.
- [ ] Verify rescheduling to today or tomorrow.

### Projects

- [ ] Verify project creation.
- [ ] Verify project editing.
- [ ] Verify project deletion.
- [ ] Verify project search.
- [ ] Verify project filtering.
- [ ] Verify project sorting.

### Tasks

- [ ] Verify task creation.
- [ ] Verify task editing.
- [ ] Verify task deletion.
- [ ] Verify task completion.
- [ ] Verify task reopening.
- [ ] Verify project assignment.
- [ ] Verify task search.
- [ ] Verify task filtering.
- [ ] Verify task sorting.

### Settings

- [ ] Verify user profile updates.
- [ ] Verify password changes.
- [ ] Verify account security information.
- [ ] Verify recent authentication requirements.
- [ ] Verify account deletion using a disposable account.
- [ ] Verify account deletion worker behavior.

### Security

- [ ] Verify cross-account data isolation.
- [ ] Verify restricted CORS configuration.
- [ ] Verify rate-limit behavior.
- [ ] Verify secure HTTP headers.
- [ ] Verify sensitive API cache protection.
- [ ] Verify invalid authentication handling.

### User Experience

- [ ] Verify desktop layout.
- [ ] Verify mobile layout.
- [ ] Verify light theme.
- [ ] Verify dark theme.
- [ ] Verify loading states.
- [ ] Verify empty states.
- [ ] Verify error recovery.
- [ ] Verify offline notifications.
- [ ] Verify keyboard navigation.
- [ ] Verify dialog accessibility.
- [ ] Verify screen reader announcements.

### Cleanup

- [ ] Remove temporary smoke-test project data.
- [ ] Remove temporary smoke-test task data.
- [ ] Remove temporary smoke-test database accounts.
- [ ] Remove matching Firebase test accounts.

Do not remove legitimate production user data.

## 13. Rollback Preparation

- [x] Document backend rollback procedure.
- [x] Document frontend rollback procedure.
- [x] Document database recovery procedure.
- [x] Document post-rollback verification.
- [ ] Confirm available Render rollback targets.
- [ ] Confirm available Vercel rollback targets.
- [ ] Confirm database recovery history window.
- [ ] Confirm production recovery strategy.
- [ ] Record the deployed release identifiers.

For an initial deployment, a compatible previous
production release may not exist.

If no safe rollback target is available,
restrict public access until a verified fix
can be deployed.

See [Rollback Guide](rollback.md).

## 14. Release Approval

- [ ] Confirm final release candidate validation.
- [ ] Confirm all required CI checks pass.
- [ ] Confirm all release-blocking checks pass.
- [ ] Confirm production backend availability.
- [ ] Confirm production frontend availability.
- [ ] Confirm production smoke testing passes.
- [ ] Confirm documentation for the intended version.
- [ ] Confirm approved production commit.
- [x] Create Git tag v1.2.1.
- [ ] Create GitHub Release.
- [ ] Publish release notes.
- [ ] Approve public release.

### v1.2.1 Release Record

| Item                        | Value                                  |
| --------------------------- | -------------------------------------- |
| Release version             | v1.2.1                                 |
| Git tag date                | 2027-01-02                             |
| Tagged main commit          | `321960b`                              |
| Render deployment ID        | Pending                                |
| Vercel deployment ID        | Pending                                |
| Production migration status | No new migrations; live status pending |
| CI status                   | Pending                                |
| Production smoke tests      | Pending                                |
| Release approval            | Pending                                |

### Historical v1.2.0 Release Record

| Item                        | Value      |
| --------------------------- | ---------- |
| Release version             | v1.2.0     |
| Git tag date                | 2027-01-01 |
| Tagged main commit          | `6bf6e0e`  |
| Render deployment ID        | Pending    |
| Vercel deployment ID        | Pending    |
| Production migration status | Pending    |
| CI status                   | Pending    |
| Production smoke tests      | Pending    |
| Release approval            | Pending    |

## 15. Post-Release Maintenance

- [ ] Monitor backend availability.
- [ ] Monitor frontend availability.
- [ ] Monitor database usage.
- [ ] Monitor API response times.
- [ ] Monitor authentication errors.
- [ ] Monitor application error rates.
- [ ] Review security alerts.
- [ ] Review dependency updates.
- [ ] Review user feedback.
- [ ] Track reported bugs.
- [ ] Maintain accessibility regression coverage.
- [ ] Review database recovery options.
- [ ] Plan future improvements.

## Release Approval

A PlanBoard release is ready for production only after all
release-blocking requirements have been verified.

Passing automated tests alone does not guarantee
production readiness.

All unresolved security, data integrity,
authentication, and critical accessibility
issues must be evaluated before public release.

Production deployment and release approval
must be recorded explicitly.

Current status: v1.2.1 tagged on main at `321960b`;
record CI results, production deployment, live smoke tests,
GitHub Release publication, and release approval in the
v1.2.1 verification record above.

The v1.2.0 verification record remains a historical baseline.
