# HR Dashboard — Frontend

A small HR-tech single-page application with two pages: an overview **Dashboard** of HR
metrics and recent activity, and an **Employees** page with a filterable, sortable data
table. Built as a frontend code challenge and kept here as a portfolio project.

The UI is fully internationalized (German / English), themeable (light / dark), and
responsive across mobile, tablet, and desktop.

## Stack

| Area              | Choice                                                          |
| ----------------- | -------------------------------------------------------------- |
| Framework         | [React 19](https://react.dev) + [React Router v7](https://reactrouter.com) (framework mode, SSR-capable) |
| Language          | TypeScript (strict)                                            |
| Component library | [@zvoove/unity-ui](https://dub.sh/unity-ui)                    |
| Styling           | Tailwind CSS v4                                                |
| i18n              | i18next + react-i18next (`de` / `en`)                          |
| Build tool        | Vite                                                           |
| Tests             | Vitest + Testing Library (jsdom)                               |
| Linting           | ESLint (typescript-eslint, react-hooks)                        |
| CI / Deploy       | GitHub Actions; Vercel (SPA) and a static nginx Docker image   |

There is no real backend — data comes from a **mock API layer** (`app/mocked/`) that
simulates network calls with an artificial delay, so loading and error states are real.

## Getting started

Requires **Node 24** (see [.nvmrc](.nvmrc)) and **pnpm**.

```bash
nvm use            # switch to Node 24
pnpm install       # install dependencies
pnpm dev           # start the dev server at http://localhost:5173
```

### Available scripts

```bash
pnpm dev           # start the dev server
pnpm build         # production build
pnpm start         # preview the production build
pnpm typecheck     # generate route types + run tsc
pnpm lint          # run ESLint
pnpm test          # run the test suite once
pnpm test:watch    # run tests in watch mode
```

## Features

### Dashboard (`/`)
- Page header with title, description, and an action link to the Employees page
- An announcement / info banner
- Responsive KPI card grid (4 / 2 / 1 columns) with label, value, trend, and icon
- Activity feed of recent employee actions with avatars
- Upcoming events list with dates and category tags
- Onboarding progress section with progress bars
- Skeleton loading state while data is fetched, plus an error state with retry

### Employees (`/users`)
- Data table of all employees: name with avatar, first name, role, phone, postal code,
  start date, assignment-end date, status, and a row-actions menu
- Employee status rendered as colored tags
- **Text search** that filters by first or last name (case-insensitive)
- **Chip filters** per category (role, postal code, start date, assignment-end, status);
  multiple filters combine with AND logic, and clicking an active filter toggles it off
- Live result count in the table title
- **Column sorting** and a **column-visibility toggle**
- Row actions (edit / view / delete) via a pop-up menu
- Skeleton loading state and an error state with retry

### Cross-cutting
- Side navigation, breadcrumbs, top bar, theme toggle, and language switch in the app shell
- German / English translations for all visible text
- Light / dark theme with persisted user preference

## Project structure

```
app/
├── components/          # App shell (Layout) and shared feedback components
├── constants/           # Shared constants (e.g. preference keys)
├── features/
│   ├── dashboard/       # Dashboard page + presentational sections + tests
│   └── employees/       # Employees page, table, toolbar, filter logic + tests
│       ├── components/  #   table, toolbar, chips, row actions, column menu
│       ├── hooks/       #   useEmployeeFilters (search + chip filtering)
│       └── lib/         #   filter/sort/status/column helpers (unit-tested)
├── hooks/               # Generic hooks (useAsync)
├── i18n/                # i18next setup + de.json / en.json locales
├── mocked/
│   ├── api/             # Simulated async API (dashboard, employees)
│   ├── data/            # Raw mock datasets
│   ├── hooks/           # useDashboard(), useEmployees() data hooks
│   └── types/           # TypeScript data models
├── routes/              # Route modules (app-layout, home, users)
├── theme/               # Theme hook
└── routes.ts            # Route configuration
```

### Architecture notes
- **Feature-first layout** — each page owns its components, hooks, and pure logic.
- **Pure logic is isolated and unit-tested** — filtering, sorting, and status mapping live
  in `lib/` as plain functions, separate from React rendering.
- **Data fetching is centralized** in a small `useAsync` hook that the `useDashboard` /
  `useEmployees` hooks build on, giving every page consistent loading/error/refetch state.

## Testing

The suite covers data hooks, the filter/sort helpers, the `useEmployeeFilters` hook, and
integration tests for the Dashboard and Employees pages.

```bash
pnpm test
```

## Deployment

- **Vercel** — configured as an SPA via [vercel.json](vercel.json).
- **Docker / nginx** — [Dockerfile](Dockerfile) builds a static image served by nginx
  ([nginx.conf](nginx.conf)) for any container host.
- **CI** — GitHub Actions runs typecheck, tests, and build on push
  ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

## Possible future improvements

Ideas for extending the app beyond its current scope:

- **Real backend integration** — swap the `app/mocked/` layer for a real REST/GraphQL API.
  The data hooks already isolate fetching, so only that layer would change.
- **Server-side data operations** — move filtering, sorting, and pagination server-side
  for large datasets, with URL-synced query params so views are shareable and bookmarkable.
- **Pagination / virtualization** — handle thousands of employees without rendering every
  row at once.
- **Employee detail & edit flows** — wire up the row actions to real detail pages and forms
  with validation, instead of placeholder handlers.
- **Persisted UI state** — remember active filters, sort order, and column visibility
  across reloads (URL or local storage).
- **Saved filter presets** — let users name and reuse common filter combinations.
- **Export** — CSV / Excel export of the current (filtered) employee view.
- **Accessibility & E2E coverage** — add automated a11y checks and Playwright end-to-end
  tests alongside the existing unit/integration tests.
- **More locales** — the i18n setup already supports adding languages with new locale files.
- **Optimistic updates & toasts** — immediate UI feedback on edit/delete with rollback on
  failure.
