# AI Session

This challenge was completed with AI assistance (Claude Code). This document
summarizes how the work was approached and where the reasoning is recorded.

## Workflow

The collaboration followed a deliberate **analyze → plan → implement → verify**
loop rather than ad-hoc prompting:

1. **Repository analysis.** Read the README, routing, mocked API/data/types,
   the `Layout`, the i18n setup, and the `@zvoove/unity-ui` component reference
   (`node_modules/@zvoove/unity-ui/dist/llms.txt` + the type declarations) to
   ground every component choice in the real API instead of guessing.
2. **Written plan, reviewed before coding.** The architecture, file layout, and
   the filter-matching strategy were written up and explicitly approved before a
   single line was implemented. The plan and the findings are committed under
   [`docs/llm/`](docs/llm/):
   - [`00-findings.md`](docs/llm/00-findings.md) — repo analysis, README↔code
     discrepancies, the filter→data mapping table, verified Unity UI APIs.
   - [`01-plan.md`](docs/llm/01-plan.md) — architecture, file structure,
     per-task plan, ordering, definition of done.
   - [`02-verification.md`](docs/llm/02-verification.md) — verification results.
3. **Implementation** in the planned order: data hooks → i18n → shared lib →
   dashboard → employees table → filters → bonuses.
4. **Verification**: `pnpm typecheck` + `pnpm build` + a headless-Chrome smoke
   test of both routes (DOM assertions, console-error check, screenshots).

## Key decisions (also defensible in the interview)

- **`useAsync` primitive.** Both `useDashboard` and `useEmployees` share one
  generic data-fetching hook (loading/error/data/refetch + stale-request guard).
  `useEmployees` fetches the list and filter options in parallel via `Promise.all`.
- **Feature-based structure.** `app/features/{dashboard,employees}` with
  `components/`, `hooks/`, `lib/`. Route files are thin and only re-export the
  feature pages.
- **Filter logic extracted** into `useEmployeeFilters` (search + AND-combined
  chip filters + sorting), kept separate from data fetching and memoized.
- **Filter→data mapping** is the subtle part: the provided filter option values
  do not always equal the employee fields — `beruf` matches on the option
  *label*, `eintritt`/`ueberlassen` match on the *year* extracted from a
  `dd.mm.yyyy` date, `plz`/`status` match directly. Encoded as per-category
  predicates in `lib/filters.ts`.

## Discrepancies found in the starter repo

- The route is `/users` (`routes/users.tsx`), not `/employees` as the README
  text says. Built against the real route.
- The locale files did **not** contain the `dashboard.*` / `employees.*` keys the
  data references (contrary to the README). All missing keys were added to
  `de.json` and `en.json` (German primary, matching the reference).
- `EmployeeStatus` has 5 values but the status filter only lists 4
  (`bewerber-cockpit` is absent); the status Tag handles all 5.

## Tooling

Claude Code (Opus) — used for analysis, planning, implementation and the
headless verification. All output was reviewed; the reasoning trail lives in
`docs/llm/`.
