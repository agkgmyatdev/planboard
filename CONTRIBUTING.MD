# Contributing to PlanBoard

## Overview

This document defines the development workflow,
coding standards, testing requirements, and contribution
guidelines for PlanBoard.

## Development Setup

Before contributing, review:

- [Project README](README.md)
- [System Architecture](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Environment Configuration](docs/environment.md)
- [Security Policy](SECURITY.md)

## Branch Strategy

| Branch      | Purpose                    |
| ----------- | -------------------------- |
| `main`      | Stable production releases |
| `staging`   | Pre-release validation     |
| `develop`   | Active development         |
| `feature/*` | New features               |
| `fix/*`     | Bug fixes                  |
| `hotfix/*`  | Urgent production fixes    |
| `docs/*`    | Documentation updates      |
| `chore/*`   | Maintenance tasks          |
| `release/*` | Release preparation        |

## Development Workflow

```mermaid
flowchart LR
    Feature[Feature Branch] --> Develop[develop]
    Fix[Fix Branch] --> Develop
    Develop --> Staging[staging]
    Staging --> Main[main]
```

### Create a Feature Branch

```bash
git switch develop
git pull --ff-only origin develop

git switch -c feature/feature-name
```

### Create a Bug Fix Branch

```bash
git switch develop
git pull --ff-only origin develop

git switch -c fix/issue-name
```

Keep each branch focused on one logical change.

## Coding Standards

### General

- Write readable and maintainable code.
- Use meaningful names.
- Keep functions focused on a single responsibility.
- Avoid unnecessary complexity.
- Remove unused imports and variables.
- Avoid duplicate business logic.
- Write comments in English.
- Prefer comments that explain intent and reasoning.

### Frontend

- Follow the existing feature-oriented structure.
- Use reusable React components.
- Use TanStack Query for server state.
- Keep authentication state centralized.
- Preserve user-scoped cache isolation.
- Use React Hook Form for supported forms.
- Preserve light and dark theme behavior.
- Support responsive and accessible interfaces.
- Provide appropriate loading and error states.

### Backend

- Use strict TypeScript types.
- Keep routes focused on endpoint registration.
- Keep controllers focused on HTTP requests and responses.
- Place business logic in services.
- Validate external input using Zod.
- Verify authentication before protected operations.
- Enforce resource ownership on the server.
- Use consistent error responses.
- Avoid exposing internal infrastructure details.

## Database Changes

Database schema changes must include an appropriate
Prisma migration when required.

Before making changes:

1. Review the existing Prisma schema.
2. Identify affected application data.
3. Review migration behavior.
4. Confirm the intended database.
5. Evaluate rollback and recovery requirements.

Do not use destructive migration commands against
shared or production databases.

Do not manually modify an already applied migration.

## Conventional Commits

Use the following format:

```text
type(scope): description
```

### Commit Types

| Type     | Description                         |
| -------- | ----------------------------------- |
| feat     | New feature                         |
| fix      | Bug fix                             |
| refactor | Code restructuring                  |
| docs     | Documentation                       |
| test     | Test changes                        |
| chore    | Maintenance                         |
| build    | Build configuration                 |
| ci       | CI/CD configuration                 |
| perf     | Performance improvements            |
| security | Security improvements               |
| style    | Formatting without behavior changes |

Examples:

```text
feat(app): add project filtering
fix(api): enforce task ownership
test(api): add authentication regression tests
refactor(app): simplify task components
docs: complete project documentation
security(api): strengthen authentication validation
```

Each commit should represent one logical change.

## Testing Requirements

Run relevant checks before submitting changes.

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
npm --prefix app run build -- --mode development
npm --prefix app run test:e2e
```

Install Chromium with `cd app && npx playwright install chromium` when needed.
A production-mode build requires the actual production-compatible environment.
The local build check does not replace CI's production build.

Add or update regression tests when fixing defects.

Do not use real user accounts or real user data
in automated tests.

## Pull Request Guidelines

Pull requests should include:

- A clear title
- Description of the problem
- Summary of changes
- Testing results
- Relevant screenshots for UI changes
- Database or environment changes
- Security considerations when applicable

Feature, documentation, and normal bug-fix changes should target
the `develop` branch. Use pull requests for protected branches and wait for
API Quality Checks and App Quality Checks. Promote develop to staging and
staging to main through separate pull requests.

## Pull Request Checklist

- [ ] Changes follow project architecture.
- [ ] Relevant tests pass.
- [ ] Backend type checking passes when applicable.
- [ ] Frontend linting passes when applicable.
- [ ] Required builds succeed.
- [ ] No credentials are included.
- [ ] User ownership restrictions are preserved.
- [ ] Documentation is updated when necessary.
- [ ] Database changes are reviewed.
- [ ] Commit messages follow project conventions.

## Release Workflow

1. Complete feature development.
2. Run automated quality checks.
3. Review application security.
4. Merge approved development changes into staging.
5. Perform pre-release validation.
6. Merge approved staging changes into main.
7. Deploy the verified release.
8. Validate application health after deployment.
9. Update changelog and package versions as part of reviewed release preparation;
   tag the approved production commit and do not move published tags.

Diagnostic-only changes must be reviewed before
being promoted into a release.

## Dependency Management

PlanBoard uses npm lockfiles to track dependencies.

Review dependency updates individually.

Check for:

- Breaking changes
- Compatibility issues
- Security advisories
- Build failures
- Test failures

Do not merge dependency updates solely because
a newer version is available.

## Security Contributions

Do not report sensitive security vulnerabilities
through public issues.

Follow the [Security Policy](SECURITY.md)
for responsible reporting.

## Maintainer

Aung Kaung Myat

GitHub: [agkgmyatdev](https://github.com/agkgmyatdev)
