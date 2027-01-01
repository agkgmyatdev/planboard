# Performance

## Overview

PlanBoard prioritizes responsive interactions, efficient
database access, and secure authentication.

Performance improvements must preserve authentication,
authorization, session isolation, and data consistency.

## Frontend Optimizations

- Route-based code splitting.
- Lazy-loaded dashboard charts.
- Memoized dashboard calculations.
- Parallel resource queries.
- User-scoped TanStack Query caches.
- Thirty-second query stale time.
- Confirmed task mutation cache synchronization.

## Frontend Bundle Baseline

Measured on December 27, 2026, using Vite 8.4.6.

| Scope              |   Minified |      Gzip |
| ------------------ | ---------: | --------: |
| Initial JavaScript |  572.14 kB | 178.06 kB |
| Login page         |  719.02 kB | 225.19 kB |
| Dashboard view     |  855.15 kB | 268.08 kB |
| All JavaScript     | 1399.55 kB | 430.94 kB |

Additional build metrics:

- Build duration: 929 ms.
- Transformed modules: 5628.
- Generated JavaScript chunks: 36.
- Lazy dashboard chart: 365.31 kB (103.83 kB gzip).

The dashboard route measurement includes its static
dependencies but excludes dynamically loaded chart chunks.

Bundle measurements do not represent actual network
transfer times, browser rendering performance, or
Core Web Vitals.

## v1.2.0 Development Build Snapshot

Recorded January 1, 2027, with Vite 8.4.6 after merging UI/UX V2 into develop.
These are reported individual build assets, not total route payloads:

| Asset | Minified | Gzip |
| --- | ---: | ---: |
| Global CSS | 89.42 kB | 15.34 kB |
| Main index JavaScript | 45.50 kB | 13.67 kB |
| Lazy dashboard status chart | 365.36 kB | 105.05 kB |

- Build duration: 940 ms.
- Transformed modules: 5653.

The development-mode build succeeded. A production-mode bundle analysis
and real-user performance measurements must be collected separately
before comparing against the earlier route-level baseline.

## Backend Optimizations

- Shared Prisma Client instance.
- Bounded PostgreSQL connection pooling.
- User-scoped database indexes.
- Explicit public field selection.
- Authentication read fast path.
- Cached database readiness checks.
- Graceful shutdown handling.

## Benchmarking

Run the local API benchmark:

    node api/scripts/benchmark.mjs

Authenticated endpoints can also be measured by providing
a valid Firebase ID token through standard input.

Never store authentication tokens in source code,
documentation, logs, or version control.

## Performance Baseline

Measured on December 27, 2026.

Environment:

- Local development API.
- Firebase Authentication.
- Neon PostgreSQL.
- Sequential HTTP requests.
- One warm-up request per endpoint.
- Five measured requests per endpoint.

| Endpoint          |    Min | Median |     Max |
| ----------------- | -----: | -----: | ------: |
| GET /api/health   |   2 ms |   3 ms |    5 ms |
| GET /api/ready    |   2 ms |   2 ms |    3 ms |
| GET /api/auth/me  | 393 ms | 571 ms |  661 ms |
| GET /api/projects | 383 ms | 601 ms | 1004 ms |
| GET /api/tasks    | 377 ms | 707 ms |  811 ms |

## Authentication Timing

Separate diagnostic requests produced the following results:

| Operation    | Firebase | Account Sync | Auth Total |
| ------------ | -------: | -----------: | ---------: |
| User profile |   781 ms |        41 ms |     822 ms |
| Projects     |   317 ms |        96 ms |     414 ms |
| Tasks        |   292 ms |       170 ms |     461 ms |

Firebase verification was the largest measured component
of authentication latency in these diagnostic requests.

## Security Constraints

Performance changes must not:

- Disable Firebase token revocation checking.
- Bypass verified authentication.
- Weaken resource ownership validation.
- Expose credentials or private response data.
- Share private caches between authenticated identities.
- Automatically replay unsafe mutations.

## Benchmark Limitations

These measurements represent a small local development
sample rather than production load testing.

Cached readiness responses do not represent uncached
database query latency.

Network conditions, external services, database state,
and deployment regions may affect response times.

## Further Optimization

Additional architectural changes should be based on
repeatable measurements and demonstrated application needs.

Review performance again as the number of users,
projects, and tasks increases.
