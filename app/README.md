# PlanBoard Frontend

The React and Vite frontend for [PlanBoard](../README.md), a personal project
and task management web application.

The v1.2.0 product release introduces the Compact Professional Workspace UI/UX
while preserving the original PlanBoard brand.

## Stack

React, Vite, React Router, TanStack Query, React Hook Form, Zod, Tailwind CSS,
shadcn/ui, Phosphor Icons, next-themes, Sonner, Recharts, and Firebase Authentication.
Testing uses Node's test runner, Playwright, and axe-core.

## Local Development

Use Node.js 26 and npm. From this directory:

```bash
npm ci
cp -n .env.example .env
```

Provide the backend origin and public Firebase Web SDK configuration in `.env`.
See the [environment guide](../docs/environment.md). Never put Firebase Admin
credentials or other server secrets in frontend configuration.

Start the API separately from the repository root with
`npm --prefix api run dev`, then run:

```bash
npm run dev
```

Open http://localhost:5173. The default local API origin is http://localhost:4000.

## Application Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/login` | Guest | Sign in |
| `/register` | Guest | Create an account |
| `/forgot-password` | Guest | Reset password |
| `/` | Protected | Dashboard |
| `/today` | Protected | Daily planner |
| `/projects` | Protected | Project management |
| `/tasks` | Protected | Task management |
| `/settings` | Protected | Profile and security settings |

Unknown routes display a not-found page. Private routes require a verified
authenticated session and initialized profile.

## Source Layout

```text
app/
├── e2e/                 # Browser tests and isolated fixtures
├── public/brand/        # Existing brand assets
├── scripts/             # Bundle analysis
├── src/
│   ├── components/      # Shared UI and layouts
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── planner/
│   │   ├── projects/
│   │   ├── settings/
│   │   └── tasks/
│   ├── lib/             # API and shared utilities
│   ├── pages/           # Authentication and fallback pages
│   ├── index.css        # Theme tokens and global styles
│   ├── main.jsx
│   └── router.jsx
├── playwright.config.js
└── vite.config.js
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite |
| `npm run lint` | Run ESLint |
| `npm test` | Run frontend unit tests |
| `npm run build` | Build using production-mode configuration |
| `npm run build -- --mode development` | Build using local development configuration |
| `npm run preview` | Preview build output |
| `npm run build:analyze` | Analyze production bundle |
| `npm run test:e2e` | Run Chromium E2E tests |
| `npm run test:e2e:ui` | Launch Playwright UI |
| `npm run test:e2e:headed` | Run tests in visible Chromium |

## Testing

```bash
npm run lint
npm test
npm run build -- --mode development
npx playwright install chromium
npm run test:e2e
```

The E2E suite starts a dedicated Vite server on `127.0.0.1:4173` with
disposable Firebase configuration and mocked API responses. Stop other Vite
processes for this project before starting the tests. Live credentials and a
production database are not required.

For a single focused suite:

```bash
npx playwright test e2e/tasks-appearance.spec.js
```

The recorded v1.2.0 baseline was **166 unit tests and 317 Chromium E2E tests,
all passing**. Browser coverage includes both themes, desktop/tablet/mobile
appearance, CRUD operations, route restoration, API failures, and accessibility.
Production authentication and deployment must be tested separately.

## UI and Architecture Guidelines

- Keep shared styles in semantic theme tokens; preserve full light/dark parity.
- Maintain the existing PlanBoard logo and compact workspace design.
- Preserve user-scoped query caches and session-aware mutations.
- Keep loading, error, empty, disabled, and focus states accessible.
- Add regression tests when changing user-facing workflows.
- Use pull requests into develop and promote through staging to main.

See the [architecture](../docs/architecture.md), [accessibility](../docs/accessibility.md),
[performance](../docs/performance.md), and [contributing](../CONTRIBUTING.MD) guides.
