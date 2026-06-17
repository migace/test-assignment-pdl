# Conventions & gotchas

The hard rules. Treat this as a checklist — most review feedback on this codebase
maps to a line here. Context lives in [architecture.md](./architecture.md); the
how-to-add guides are in [recipes.md](./recipes.md).

## Unity UI (`@zvoove/unity-ui`)

- **All UI comes from Unity UI.** Reach for a Unity UI component before a native
  element. Tailwind classes are only for native elements where no component fits
  (e.g. the layout grid in `Layout.tsx`).
- **Never pass `className` or `style` to a Unity UI component.** They carry their own
  design tokens and layout props (`gap`, `padding`, `align`, `direction`, `width`,
  `columns`, `variant`, `color`, …). Use those props instead.
- **`Stack` defaults to `align="baseline"`** — set `align` explicitly whenever you
  mean to center/start.
- **`Grid`** takes responsive `columns={{ minimum, tablet, desktop }}`. Use it for
  responsive layouts rather than CSS.
- **`InfoBox`** takes text via the `message` prop (string), not children.
- **`Tag` / status colors** use palette tokens: `green | yellow | pink | steel-blue |
  error | primary | neutral`. Status → color lives in
  [lib/status.ts](../../app/features/employees/lib/status.ts).
- **`Table`** is driven by `columns` + `data` (rows keyed by column `id`, values are
  `ReactNode`). Sorting via `orderBy` + `onOrderByChange`; hide columns via
  `hiddenColumns`; `filters` / `actions` / `title` / `emptyState` / `loading` are
  built-in slots. See [EmployeesTable.tsx](../../app/features/employees/components/EmployeesTable.tsx).
- **Icons are semantic string names** (`home`, `users`, `search`, `edit`, `delete`,
  `refresh`, `info`, …), typed as `CommonIconNames`.
- When unsure of an API, check the package's `dist/llms.txt` / `dist/unity-ui.d.ts`
  rather than guessing props.

## i18n

- **No hardcoded user-facing strings.** Every visible string is a `t()` key.
- **Keys must exist in both** [de.json](../../app/i18n/locales/de.json) **and**
  [en.json](../../app/i18n/locales/en.json). `de` is default + fallback, so a missing
  `en` key silently renders German — easy to miss, so add both.
- **Translatable data stores a `*Key`**, not text (`labelKey`, `announcementKey`,
  `actionKey`, `titleKey`, …). The component resolves it: `t(item.labelKey)`.
- Interpolation uses `{{name}}` syntax (`t("employees.table.title", { count })`).

## TypeScript

- **Strict, no `any`.** `pnpm typecheck` must pass (it regenerates route types first).
- Derive types from data where possible (`FilterKey = keyof EmployeeFilters`,
  `EmployeeColumnId` from `SortColumn`) so adding a field propagates automatically.
- Prefer declarative tables (records/arrays) over branching: `EMPLOYEE_COLUMNS`,
  `EMPLOYEE_STATUS`, `PREDICATES`, `SORT_VALUE`. Extend the table, not a `switch`.

## React patterns

- **Orchestrator → presentational.** The page component owns data + loading/error
  branching; child components are pure and prop-driven.
- **Data hooks wrap `useAsync`.** Wrap the async fn in `useCallback` (it's an effect
  dependency) and reshape results with safe defaults (`data?.x ?? []`).
- **Memoize derived data.** Filtered lists, table `columns`/`data` — use `useMemo` /
  `useCallback` so the table doesn't rebuild every render.
- **Don't mutate source arrays.** Copy before sorting (`useEmployeeFilters` sorts a
  `.filter()` result, never the input).
- **Loading and error states are real** (300ms mock delay). Every page needs a
  skeleton and an `<ErrorState onRetry={refetch} />` path.

## Testing

- **Pure logic** (`lib/`) → plain unit tests (`filters.test.ts`).
- **Hooks** → tested in isolation (`useEmployeeFilters.test.ts`, `useEmployees.test.ts`).
- **Pages** → integration tests with Testing Library (`Dashboard.test.tsx`,
  `EmployeesPage.test.tsx`).
- Add or extend tests for any new logic; mirror the nearest existing test file.

## Domain gotchas (don't get caught by these)

- **Route is `/users`**, even though the feature is named "employees".
- **5 statuses, 4 status filters.** `bewerber-cockpit` is in the data + status map but
  not in the filter options — the tag renders all 5, the filter only the 4 provided.
- **Filter option value ≠ employee field**, per category — `beruf` matches the option
  *label*, `eintritt`/`ueberlassen` match the *year* of a date, `plz`/`status` match
  directly. Decide the rule per predicate in
  [filters.ts](../../app/features/employees/lib/filters.ts).
- **Dates are `dd.mm.yyyy` strings** — never sort lexically; use `dateToSortable()`.

## Final checklist before done

- [ ] `pnpm typecheck` clean (no `any`)
- [ ] `pnpm lint` clean
- [ ] `pnpm test` green (new logic covered)
- [ ] `pnpm build` passes
- [ ] No new console errors / React warnings / `i18next::missingKey`
- [ ] Both `de.json` and `en.json` updated
- [ ] No `className` / `style` on Unity UI components
- [ ] New columns/filters/sections wired through the data tables, not ad-hoc
