# LLM docs — start here

Documentation written for an AI coding agent working in this repo. Read this page
first, then the doc that matches your task. Everything here describes the **current
state** of the app and the conventions to follow when extending it.

## Map

| Doc | When to read it |
| --- | --- |
| [architecture.md](./architecture.md) | Always, before touching code. Layers, data flow, file map, and the rules every change must follow. |
| [recipes.md](./recipes.md) | When adding something. Copy-paste-shaped, step-by-step guides for the common changes (new page, dashboard section, table column, filter, data resource, locale). |
| [conventions.md](./conventions.md) | The hard rules and gotchas — Unity UI usage, i18n, no `className` on library components, testing expectations. Quick reference / checklist. |

The numbered files are a **historical record** of the original build session, not a
guide. They describe the app as it was being built and the reasoning at the time.
Don't treat them as the source of truth for the current code — the three docs above are.

- [00-findings.md](./00-findings.md) — pre-implementation analysis of the starter repo.
- [01-plan.md](./01-plan.md) — the implementation plan that was executed.
- [02-verification.md](./02-verification.md) — how the result was verified.

## The 30-second model of this app

- Two-page HR SPA: **Dashboard** (`/`) and **Employees** (`/users`).
- **Feature-first**: each page lives in `app/features/<feature>/` and owns its
  components, hooks, and pure logic.
- **No real backend.** Data comes from `app/mocked/` (artificial delay → real
  loading/error states). Data hooks isolate fetching, so swapping in a real API
  later only touches that layer.
- **All UI from `@zvoove/unity-ui`.** All visible text via `t()` (German + English).
- Pure logic (filter/sort/status/columns) lives in `lib/` as plain functions and is
  unit-tested; React components stay presentational.

## Before you finish any change

```bash
pnpm typecheck   # generates route types + tsc (strict, no `any`)
pnpm lint        # eslint
pnpm test        # vitest
pnpm build       # production build must pass
```

All four must be green. See [conventions.md](./conventions.md) for the full checklist.
