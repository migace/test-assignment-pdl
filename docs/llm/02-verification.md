# Verification

> **Historical session record — not current truth.** Snapshot of how the original
> implementation was verified. For current conventions and the per-change checklist,
> read [conventions.md](./conventions.md).

Results of verifying the implementation (date: 2026-06-16).

## Static checks

| Check            | Command          | Result |
| ---------------- | ---------------- | ------ |
| Type-check       | `pnpm typecheck` | ✅ pass (no errors) |
| Production build  | `pnpm build`     | ✅ pass (client + server bundles emitted, exit 0) |
| i18n key coverage | custom node script | ✅ all 23 data-referenced keys resolve in DE and EN |

> Note: the build prints `[INVALID_ANNOTATION]` warnings originating from the
> prebuilt `@zvoove/unity-ui` ES bundle (Vite 8 / Rolldown cannot interpret some
> `/* @__PURE__ */` comment positions). These come from the library, not our
> code, and do not fail the build.

## Runtime smoke test (headless Chrome)

The app is a client-only SPA (`react-router.config.ts` → `ssr: false`), so a
plain `curl` returns only the shell. Verification used headless Chrome with a
virtual-time budget so client JS executes before the DOM is dumped.

- `/` (Dashboard) — renders title, announcement banner, 4 KPI cards, activity
  feed, upcoming events, onboarding progress. Real data + DE translations present.
- `/users` (Employees) — renders table title `Alle Mitarbeitenden (12)`, all
  columns, employee rows, color-coded status tags, row action menus, search +
  5 filter chips, and the column-visibility button.
- **Console:** no application errors, no React warnings, no `i18next::missingKey`.
  (Only Chrome-internal GCM/process noise, unrelated to the app.)

Screenshots captured during verification confirmed the layout matches the
reference (`/tmp/dashboard.png`, `/tmp/users.png` at the time of the run).

## Acceptance criteria (README)

All boxes satisfied: hooks implemented with loading/error/data state; both pages
render with skeletons; table with all columns; case-insensitive name search;
working chip filters with AND logic; live count in the table title; Unity UI
components throughout; `pnpm typecheck` clean; no console errors.

## Bonuses delivered

Responsive layouts, filter logic extracted into a custom hook, column-visibility
toggle, table sorting (with correct `dd.mm.yyyy` date comparison), empty/error
states, Vercel config (`vercel.json`), and CI (`.github/workflows/ci.yml`).
