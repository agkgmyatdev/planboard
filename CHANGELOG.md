# Changelog

All notable changes to PlanBoard will be documented
in this file.

This project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-28

### Added

- Initial PlanBoard project and task management platform.
- Responsive dashboard with productivity statistics.
- Project creation, editing, deletion, and organization.
- Task creation, editing, deletion, and status management.
- Project-based task grouping and completion tracking.
- Task priority and deadline indicators.
- Project and task searching, filtering, and sorting.
- Firebase email and password authentication.
- Google authentication.
- Email verification and password recovery.
- User profile and account security settings.
- Account deletion with background processing.
- Light and dark color themes.
- API health and database readiness endpoints.
- GitHub Actions continuous integration workflow.
- Automated frontend, backend, and browser tests.
- MIT open-source license.

### Fixed

- Clarified verification email notification messages.
- Improved sanitized production Firebase authentication diagnostics.

### Security

- Firebase ID token verification and revocation checks.
- Verified email requirements for protected resources.
- User-scoped project and task authorization.
- Database-enforced task and project ownership.
- Private API response cache protection.
- Identity-scoped frontend query caches.
- Session-aware mutation handling.
- Sanitized API errors and form validation messages.
- Configurable trusted proxy settings.
- IP-based and authenticated user rate limiting.
- Additional protection for account deletion requests.
- Security headers and restricted CORS configuration.
- Environment variable validation.
- Secure Firebase Admin credential configuration.

### Performance

- PostgreSQL connection pooling.
- Optimized authentication and account synchronization.
- Database indexes for resource queries.
- Route-based frontend code splitting.
- Lazy loading of dashboard visualization components.
- Optimized task grouping and project statistics.
- Controlled API retries and cache invalidation.
- Production JavaScript bundle analysis.

### Accessibility

- Semantic page headings and navigation.
- Keyboard-accessible forms and controls.
- Accessible dialog descriptions.
- Dialog focus restoration.
- Screen-reader-friendly status announcements.
- Form validation feedback.
- Responsive desktop and mobile layouts.

### Reliability

- Graceful backend shutdown.
- Database readiness monitoring.
- API failure recovery.
- Cached data preservation during refresh failures.
- Protection against overlapping form submissions.
- Prevention of automatic failed-write replay.
- Offline and reconnection notifications.
- Input preservation after failed submissions.

### Testing

- Backend unit and HTTP regression tests.
- Authentication and authorization tests.
- Account deletion policy tests.
- Frontend unit tests.
- Session isolation and mutation lifecycle tests.
- Playwright end-to-end tests.
- API recovery and offline behavior tests.
- 70 unique Chromium end-to-end test cases.
- 350 successful test executions during release preparation.

### Documentation

- Project setup and development instructions.
- Architecture documentation.
- API reference.
- Environment configuration guide.
- Security policy.
- Contribution guidelines.
- Accessibility documentation.
- Performance documentation.
- Release readiness checklist.
- MIT license information.
- Production deployment runbook.
- Production rollback and recovery guide.

[Unreleased]: https://github.com/agkgmyatdev/planboard/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/agkgmyatdev/planboard/releases/tag/v1.0.0
