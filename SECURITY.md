# Security Policy

## Overview

PlanBoard is designed to protect authentication credentials,
application data, and user-owned resources.

Security is an ongoing development responsibility.

## Supported Versions

PlanBoard is currently under active development.

Security fixes are prioritized for the maintained
release and development branches.

| Branch    | Purpose                |
| --------- | ---------------------- |
| `main`    | Stable releases        |
| `staging` | Pre-release validation |
| `develop` | Active development     |

No long-term backward compatibility or maintenance
guarantee is currently provided.

## Reporting a Vulnerability

Please report security vulnerabilities privately.

Do not publish sensitive vulnerability details,
credentials, authentication tokens, or private user data
in public GitHub issues.

If private vulnerability reporting is enabled for the
repository, use the GitHub Security reporting interface.

Otherwise, contact the project maintainer privately.

Include:

- Affected feature or endpoint
- Description of the vulnerability
- Steps to reproduce
- Expected and actual behavior
- Potential impact
- Suggested mitigation, if available

Remove sensitive credentials and personal information
from submitted evidence.

## Authentication Security

PlanBoard uses Firebase Authentication.

The backend:

- Verifies Firebase ID tokens.
- Checks token revocation.
- Requires supported authentication providers.
- Requires verified email addresses.
- Synchronizes verified identities with local accounts.
- Requires recent authentication for account deletion.

Authentication credentials must never be written to logs
or committed to the repository.

## Authorization

Projects and tasks belong to individual users.

The backend derives the user identity from verified
authentication context.

Clients cannot choose another user's identity through
request parameters or request bodies.

Resource ownership is checked before protected operations.

Missing and inaccessible resources return consistent
not-found responses.

## Input Validation

The backend validates external input using Zod.

Validation includes:

- Environment configuration
- Request bodies
- URL parameters
- Query parameters
- Resource identifiers
- Supported task statuses
- Supported task priorities

Invalid input is rejected before business operations.

## API Security

The backend implements:

- Helmet HTTP security headers
- Restricted CORS origin configuration
- IP-based rate limiting
- Authenticated-user rate limiting
- Account deletion rate limiting
- Request body size limits
- Sensitive response cache prevention
- Consistent error responses

## Rate Limiting

| Policy             | Limit        | Window     |
| ------------------ | ------------ | ---------- |
| IP API             | 300 requests | 1 minute   |
| Authenticated user | 120 requests | 1 minute   |
| Account deletion   | 5 requests   | 15 minutes |

Deployment-specific proxy configuration must be validated
to ensure appropriate client IP identification.

The current in-memory rate limit store is process-local
and does not provide distributed rate limiting across
multiple API instances.

## Frontend Security

The frontend uses Firebase Authentication for managing
authentication sessions.

Security requirements include:

- User-scoped query caches
- Cache isolation between authenticated users
- Secure mutation lifecycle handling
- Controlled authentication state transitions
- Protection against stale authenticated user data
- Production HTTP security headers

Server-side authorization remains required regardless
of frontend access restrictions.

## Database Security

PlanBoard stores application data using PostgreSQL
through Prisma ORM.

Security controls include:

- User-scoped database queries
- Foreign key relationships
- Resource ownership constraints
- Bounded database connection pools
- Database connection timeouts
- Safe database error responses

Database credentials must remain server-side.

Production database migrations must be reviewed
before execution.

## Secret Management

Never commit:

- Environment files containing credentials
- PostgreSQL credentials
- Firebase Admin service account keys
- Private API keys
- Firebase ID tokens
- Diagnostic tokens
- Other authentication credentials

Firebase Admin credentials must be stored outside
the source repository.

Frontend environment variables must contain only
configuration appropriate for public client applications.

If a credential is accidentally exposed:

1. Revoke or rotate the affected credential.
2. Remove the credential from application configuration.
3. Review repository history for accidental disclosure.
4. Update affected environments with replacement credentials.
5. Review relevant access and application logs.

Removing a credential from the latest commit is not
a substitute for revoking an exposed credential.

## Account Deletion Security

Account deletion requires:

- Verified Firebase authentication
- Recent authentication
- Authenticated-user rate limiting
- Additional account deletion rate limiting
- An enabled account deletion feature flag

The deletion workflow records a durable request
before removing local account data.

Firebase account deletion is processed by a
background worker with retry handling.

Account deletion remains disabled by default.

## Logging

Application logs must not include:

- Passwords
- Authorization headers
- Authentication tokens
- Database connection URLs
- Firebase Admin credentials
- Raw sensitive request bodies

Production errors should expose only safe,
intentionally selected information.

Temporary diagnostics must be protected, reviewed,
and removed or disabled when no longer required.

## Dependency Security

Dependencies are monitored through maintenance
and security review processes.

Dependency changes must be reviewed and tested
before being merged.

Security updates should be prioritized according
to severity, applicability, and application impact.

## Deployment Security Checklist

- [ ] HTTPS configuration verified.
- [ ] Environment variables validated.
- [ ] Credentials stored securely.
- [ ] Firebase project configuration verified.
- [ ] Frontend CORS origin verified.
- [ ] Trusted proxy configuration verified.
- [ ] Rate limiting verified.
- [ ] Production security headers verified.
- [ ] Authentication and authorization tests pass.
- [ ] Database migration status reviewed.
- [ ] Account deletion feature flag reviewed.
- [ ] Health and readiness endpoints verified.
- [ ] Temporary diagnostic services reviewed.
- [ ] Recovery and rollback procedures reviewed.

## Responsible Disclosure

Please allow the maintainer reasonable time to investigate
and address a reported vulnerability before public disclosure.

## Maintainer

Aung Kaung Myat

GitHub: [agkgmyatdev](https://github.com/agkgmyatdev)
