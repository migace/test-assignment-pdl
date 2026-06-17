# CLAUDE.md

Index for AI agents working in this repo. This file is the entry point — it routes you
to the detailed docs. **Read the doc that matches your task before editing.**

## What this is

A small HR-tech SPA (React 19 + React Router v7, client-only) with two pages: a
**Dashboard** (`/`) and a filterable/sortable **Employees** table (`/users`). No real
backend — data comes from a mock layer with an artificial delay. UI is `@zvoove/unity-ui`,
fully i18n'd (German default + English).

## Where to look — `docs/llm/`

| I want to… | Read |
| --- | --- |
| Get oriented / find the right doc | [docs/llm/README.md](docs/llm/README.md) |
| Understand layers, data flow, file map | [docs/llm/architecture.md](docs/llm/architecture.md) |
| **Add a feature** (page, dashboard section, table column, filter, data hook, locale, row action) | [docs/llm/recipes.md](docs/llm/recipes.md) |
| Check the rules / gotchas / pre-commit checklist | [docs/llm/conventions.md](docs/llm/conventions.md) |
| See the original build session (historical, not current truth) | [docs/llm/00-findings.md](docs/llm/00-findings.md), [01-plan.md](docs/llm/01-plan.md), [02-verification.md](docs/llm/02-verification.md) |

User-facing project overview (stack, scripts, deployment): [README.md](README.md).

## Non-negotiables (full list in conventions.md)

- **All UI from `@zvoove/unity-ui`.** Never put `className`/`style` on its components —
  use their layout/token props. Tailwind only on native elements.
- **No hardcoded user-facing strings.** Every visible string is a `t()` key present in
  **both** `app/i18n/locales/de.json` and `en.json` (`de` is default + fallback).
- **TypeScript strict, no `any`.**
- **Thin routes, thick features.** Logic lives in `app/features/<feature>/`; route
  modules just render the page.
- **Extend the data tables, not ad-hoc branches** — columns, filters, and status colors
  are declarative (`EMPLOYEE_COLUMNS`, `PREDICATES`, `EMPLOYEE_STATUS`).

## Before finishing any change

```bash
pnpm typecheck   # strict, regenerates route types
pnpm lint
pnpm test
pnpm build
```

All four green, no new console errors, both locales updated.
