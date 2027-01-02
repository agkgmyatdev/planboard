# Changelog

All notable changes to PlanBoard will be documented
in this file.

This project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

No unreleased changes.

## [1.2.1] - 2027-01-02

### Added

- In-app browser detection for Facebook, Instagram, and Messenger.
- Accessible browser compatibility notice for authentication pages.
- Copy PlanBoard link action with manual copying fallback.
- Browser compatibility policy for Google authentication.
- Unit tests for browser detection and Google popup policy.
- Playwright regression tests for embedded browser authentication.

### Fixed

- Prevent Google sign-in from starting in detected embedded browsers.
- Improve authentication guidance when browser storage is unavailable.
- Provide clearer feedback when authentication popups are blocked.
- Protect Google reauthentication for password setup and account deletion.
- Preserve email and password authentication in embedded browsers.

### Changed

- Align frontend and backend package versions to 1.2.1.
- Standardize Firebase browser compatibility error messages.

### Security

- Preserve Firebase identity verification requirements.
- Preserve recent authentication requirements for sensitive operations.
- Continue sanitizing authentication errors without exposing private details.
- Copy only the public PlanBoard URL without authentication parameters.

### Accessibility

- Accessible browser compatibility notice with a descriptive heading.
- Screen-reader-friendly clipboard status announcements.
- Manual copying fallback when clipboard access is unavailable.
- Preserve keyboard navigation and authentication form accessibility.

### Testing

- Add Facebook, Instagram, and Messenger browser detection tests.
- Add Google popup compatibility policy tests.
- Add Firebase error sanitization regression tests.
- Add login and registration browser compatibility tests.
- Add clipboard success and failure regression tests.
- Preserve existing authentication and account security coverage.

### Documentation

- Document embedded browser authentication limitations.
- Refresh project and frontend guides, release workflow, and recorded testing baselines for v1.2.0.
- Align release documentation with the v1.2.1 repository tag.

## [1.2.0] - 2027-01-01

### Added

- Compact workspace headers and task, project, and Today overview cards.
- Individual active task filter removal.
- Task overview statistics and regression tests.
- Responsive appearance tests for authentication, workspace, Dashboard, Today, Projects, Tasks, and Settings.

### Changed

- Redesigned login, registration, password recovery, and all private workspace pages.
- Refined project cards, task rows, action menus, filtering, and CRUD dialogs.
- Standardized light and dark theme surfaces, navigation, and shared Fuchsia total-task indicators.
- Improved profile, account security, and password management layouts.
- Refined notifications, loading, empty, error, and validation states.
- Preserved the existing brand and authentication/data-management functionality.

### Accessibility

- Expanded theme, contrast, keyboard focus, dialog, and reduced-motion regression coverage.
- Preserved focus restoration and accessible status feedback across task and project interactions.

### Testing

- Recorded 166 passing frontend unit tests and 317 passing Chromium E2E tests (483 total).
- ESLint and development-mode build passed.
- Mocked browser tests do not replace live production checks.

## [1.1.0] - 2026-12-30

### Added

- Dedicated Today Planner page.
- Overdue, due today, and completed task grouping.
- Quick task creation with today's deadline.
- Daily task completion progress tracking.
- Quick rescheduling to today or tomorrow.
- Rescheduling success and error feedback.

### Fixed

- Preserved the Today route after authentication.
- Separated rescheduling visibility from focus restoration.

### Accessibility

- Accessible daily planner task sections.
- Keyboard focus restoration after rescheduling.
- Updated mobile navigation keyboard order.
- Descriptive Today page browser title.

### Testing

- Daily planner unit tests.
- Calendar date regression tests.
- Rescheduling notification tests.
- Seven daily planner end-to-end test cases.
- Twenty-four daily planner accessibility test cases.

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

[Unreleased]: https://github.com/agkgmyatdev/planboard/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/agkgmyatdev/planboard/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/agkgmyatdev/planboard/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/agkgmyatdev/planboard/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/agkgmyatdev/planboard/releases/tag/v1.0.0
