# Architecture

The current shape of the app and the layering every change must respect. Read this
before editing. For step-by-step additions see [recipes.md](./recipes.md); for the
hard rules and gotchas see [conventions.md](./conventions.md).

## Stack

| Area | Choice |
| --- | --- |
| Framework | React 19 + React Router v7 (framework mode, `ssr: false` → client SPA) |
| Language | TypeScript, strict, no `any` |
| UI | `@zvoove/unity-ui` (styles wired in `app/app.css`) |
| Styling | Tailwind CSS v4 — only on native elements, never on Unity UI components |
| i18n | i18next + react-i18next, `de` (default/fallback) + `en` |
| Tests | Vitest + Testing Library (jsdom) |
| Build / runtime | Vite, Node 24, pnpm |

## Layers and data flow

The app is layered so each concern is testable and replaceable in isolation. Data
flows in one direction:

```
mocked/data        raw datasets (plain objects/arrays)
   │
mocked/api         fetchX() → mockFetch(): 300ms delay + structuredClone
   │
hooks/useAsync     generic {data, isLoading, error, refetch} state machine
   │
mocked/hooks       useDashboard() / useEmployees(): compose useAsync, shape result
   │
features/<f>/hooks presentation logic (e.g. useEmployeeFilters: search/filter/sort)
   │
features/<f>/lib   pure functions (filters, sort, status map, column meta) — unit-tested
   │
features/<f>/components   presentational Unity UI components, driven by props
   │
features/<f>/<Feature>.tsx   orchestrator: calls data hook, handles loading/error, composes sections
   │
routes/*.tsx       thin route module: re-exports the feature page
   │
routes.ts          route table (wrapped in app-layout → Layout shell)
```

**Why it's split this way:** fetching is isolated in `mocked/hooks` + `useAsync`, so
replacing the mock with a real API only touches those files. Presentation logic
(`useEmployeeFilters`) is separate from data, so it unit-tests without the network.
Pure logic in `lib/` has no React dependency, so it tests as plain functions.

## File map

```
app/
├── root.tsx                      # html document, providers, global setup
├── routes.ts                     # route table
├── routes/
│   ├── app-layout.tsx            # wraps every page in <Layout><Outlet/></Layout>
│   ├── home.tsx                  # → Dashboard
│   └── users.tsx                 # → EmployeesPage
├── components/
│   ├── Layout/                   # app shell: side nav, breadcrumbs, top bar, theme, language
│   └── feedback/ErrorState.tsx   # shared error + retry (used by both pages)
├── constants/preferences.ts      # storage keys, language/theme enums
├── features/
│   ├── dashboard/
│   │   ├── Dashboard.tsx          # orchestrator
│   │   ├── components/            # DashboardHeader, KpiCards, ActivityFeed,
│   │   │                          #   UpcomingEvents, OnboardingProgress, DashboardSkeleton
│   │   ├── Dashboard.test.tsx     # integration test
│   │   └── index.ts               # public export
│   └── employees/
│       ├── EmployeesPage.tsx      # orchestrator
│       ├── components/            # EmployeesTable, EmployeesToolbar, EmployeesHeader,
│       │                          #   FilterChip, ColumnVisibilityMenu, EmployeeRowActions,
│       │                          #   EmployeeStatusTag
│       ├── hooks/useEmployeeFilters.ts   # search + chip filters + sort (memoized)
│       ├── lib/
│       │   ├── filters.ts          # yearOf, dateToSortable, predicates, matchesSearch
│       │   ├── columns.ts          # EMPLOYEE_COLUMNS — single source of truth for columns
│       │   └── status.ts           # EMPLOYEE_STATUS — status → {color, labelKey}
│       ├── *.test.ts(x)            # unit + integration tests
│       └── index.ts
├── hooks/useAsync.ts             # generic data-fetching primitive
├── i18n/
│   ├── i18n.ts                   # init, persisted language, fallback de
│   ├── changeLanguage.ts
│   └── locales/{de,en}.json      # ALL visible text — keep both in lockstep
├── mocked/
│   ├── api/{client,dashboard,employees}.ts   # mockFetch + fetchX()
│   ├── data/{dashboard,employees}.ts          # raw datasets
│   ├── hooks/{useDashboard,useEmployees}.ts   # data hooks
│   └── types/{dashboard,employee}.ts          # data models
└── theme/useTheme.ts
```

## Conventions baked into the code

These patterns already exist everywhere — match them, don't invent alternatives.

- **Thin routes, thick features.** `routes/users.tsx` just renders `<EmployeesPage />`.
  All logic and composition lives under `features/`.
- **Orchestrator pattern.** Each feature's top component calls its data hook and
  branches: `if (error) return <ErrorState onRetry={refetch} />` → loading skeleton →
  composed sections. See [Dashboard.tsx](../../app/features/dashboard/Dashboard.tsx)
  and [EmployeesPage.tsx](../../app/features/employees/EmployeesPage.tsx).
- **Data hooks build on `useAsync`.** Wrap the fetch in `useCallback` (it's an effect
  dependency), pass to `useAsync`, then reshape `data` into named fields with safe
  defaults (`data?.employees ?? []`). Parallel fetches use `Promise.all`.
- **Pure logic in `lib/`, driven by data tables.** Columns, status colors, and filter
  predicates are declarative records/arrays, not scattered conditionals. Changing
  behavior usually means editing one table (e.g. `EMPLOYEE_COLUMNS`, `EMPLOYEE_STATUS`,
  `PREDICATES`).
- **i18n keys, not strings.** Components hold i18n *keys*; the mock data references
  keys too (`labelKey`, `announcementKey`, …). `t()` resolves them at render. Every
  key must exist in **both** `de.json` and `en.json`.
- **Memoize derived row/column data.** `EmployeesTable` builds `columns`/`data` with
  `useMemo`; `useEmployeeFilters` memoizes the filtered list. Keep new derived data
  memoized to avoid re-renders.

## Known gotchas (carried over from the original analysis)

- **Route is `/users`, not `/employees`** despite the "employees" naming inside the feature.
- **`EmployeeStatus` has 5 values, the status filter only 4.** `bewerber-cockpit` exists
  in the data + `EMPLOYEE_STATUS` map but is intentionally absent from filter options.
  The status tag must handle all 5; the filter operates on the 4 provided options.
- **Filter option value ≠ employee field**, per category. `beruf` matches on the option
  *label* (value is a slug); `eintritt`/`ueberlassen` options are years matched against
  the *year* of a `dd.mm.yyyy` date; `plz`/`status` match the field directly. See
  `PREDICATES` in [filters.ts](../../app/features/employees/lib/filters.ts).
- **Dates are `dd.mm.yyyy` strings.** Never sort them lexically — use `dateToSortable()`.
