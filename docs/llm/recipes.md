# Recipes — adding features

Step-by-step guides for the changes you'll actually make. Each recipe lists the files
to touch in order and points at an existing example to copy. Read
[architecture.md](./architecture.md) first; honor [conventions.md](./conventions.md)
throughout. After every recipe, run the [definition of done](#definition-of-done).

---

## 1. Add a new page / route

Example to copy: the Employees page (`routes/users.tsx` → `features/employees/`).

1. **Create the feature folder** `app/features/<name>/`:
   - `<Name>Page.tsx` — orchestrator. Call a data hook, branch on `error` →
     `<ErrorState onRetry={refetch} />`, then loading skeleton, then composed sections
     inside `<Stack direction="column" gap="lg" padding="lg" width="100%">`.
   - `components/` — presentational pieces, one concern each.
   - `index.ts` — `export { <Name>Page } from "./<Name>Page";`
2. **Add the route module** `app/routes/<name>.tsx` — thin, just renders the page:
   ```tsx
   import { <Name>Page } from "../features/<name>";
   export default function <Name>() {
     return <<Name>Page />;
   }
   ```
3. **Register the route** in [app/routes.ts](../../app/routes.ts), inside the
   `layout("routes/app-layout.tsx", [...])` array:
   ```ts
   route("<slug>", "routes/<name>.tsx"),
   ```
4. **Add it to navigation** in [Layout.tsx](../../app/components/Layout/Layout.tsx):
   - Add a `menuItems` entry `{ label: t("nav.<slug>"), id: "<slug>", icon: "<icon>", to: "/<slug>" }`.
   - Add a `getBreadcrumbItems` branch for `pathname.startsWith("/<slug>")`.
   - `getActiveItemId` already keys off the first path segment, so a matching `id` lights up.
5. **Add i18n keys** `nav.<slug>` (+ any page keys) to **both** `de.json` and `en.json`.
6. **Add a data hook** if the page loads data — see recipe 5.
7. **Test** — add `<Name>Page.test.tsx` (integration) mirroring
   [EmployeesPage.test.tsx](../../app/features/employees/EmployeesPage.test.tsx).

---

## 2. Add a Dashboard section

Example to copy: `KpiCards`, `ActivityFeed`, `UpcomingEvents` in
`features/dashboard/components/`.

1. **Extend the data model** in [mocked/types/dashboard.ts](../../app/mocked/types/dashboard.ts)
   — add the new field to the dashboard type (use `*Key` fields for translatable text).
2. **Add the data** in [mocked/data/dashboard.ts](../../app/mocked/data/dashboard.ts).
3. **Build the component** in `features/dashboard/components/<Section>.tsx`:
   - Props are the slice of dashboard data it renders (e.g. `{ items: Foo[] }`).
   - Use Unity UI (`Card`, `List`, `Stack`, `Typography`, `Tag`, …). Resolve every
     `*Key` with `t()`.
4. **Compose it** in [Dashboard.tsx](../../app/features/dashboard/Dashboard.tsx) by
   passing the data slice: `<Section items={dashboard.<field>} />`. Put it in the
   `Grid` if it's a side-by-side card, otherwise directly in the `Stack`.
5. **Mirror it in the skeleton** —
   [DashboardSkeleton.tsx](../../app/features/dashboard/components/DashboardSkeleton.tsx)
   so the loading layout matches.
6. **Add i18n keys** to both locales (section title + any item keys referenced by data).

---

## 3. Add an Employees table column

The table is data-driven from one table: `EMPLOYEE_COLUMNS`. You rarely edit the table
component itself.

1. **Add the field** to the `Employee` type in
   [mocked/types/employee.ts](../../app/mocked/types/employee.ts) and populate it in
   [mocked/data/employees.ts](../../app/mocked/data/employees.ts).
2. **Add the column meta** to `EMPLOYEE_COLUMNS` in
   [lib/columns.ts](../../app/features/employees/lib/columns.ts):
   `{ id: "<field>", labelKey: "employees.columns.<field>", orderable: <bool>, toggleable: <bool> }`.
   - `EmployeeColumnId` derives from `SortColumn | "telefon" | "actions"`. If the
     column is sortable, add `"<field>"` to `SortColumn` in
     [hooks/useEmployeeFilters.ts](../../app/features/employees/hooks/useEmployeeFilters.ts).
3. **If sortable**, add a `SORT_VALUE["<field>"]` selector in `useEmployeeFilters.ts`
   (lowercase strings; use `dateToSortable` for `dd.mm.yyyy` dates).
4. **Render the cell** in [EmployeesTable.tsx](../../app/features/employees/components/EmployeesTable.tsx)
   — add `<field>: employee.<field>` to the `data` map (or a Unity UI component for
   rich cells, like the `name`/`status`/`actions` columns).
5. **Add `employees.columns.<field>`** to both locales.

---

## 4. Add an Employees chip filter

Filters are also data-driven: each key in `EmployeeFilters` becomes a chip.

1. **Add the category** to `EmployeeFilters` in
   [mocked/types/employee.ts](../../app/mocked/types/employee.ts) and provide its
   options in `employeeFiltersData` in
   [mocked/data/employees.ts](../../app/mocked/data/employees.ts) (`{ value, label }[]`).
2. **Add a predicate** to `PREDICATES` in
   [lib/filters.ts](../../app/features/employees/lib/filters.ts). **Decide the match
   rule deliberately** — option value is not always the employee field (see the
   per-category note in the file and in [architecture.md](./architecture.md#known-gotchas)).
3. `FilterKey = keyof EmployeeFilters`, so the new category flows automatically into
   `useEmployeeFilters` (toggle/active/AND logic) and the toolbar renders a chip for it.
4. **Add i18n** `employees.filters.<key>` (the chip label) to both locales.
5. **Add a unit test** in [filters.test.ts](../../app/features/employees/lib/filters.test.ts)
   for the new predicate, especially if the match rule is non-trivial.

---

## 5. Add a mocked data resource + hook

Example to copy: `useEmployees` (parallel fetch of list + filters).

1. **Type** the model in `app/mocked/types/<resource>.ts`.
2. **Data** — raw dataset in `app/mocked/data/<resource>.ts`.
3. **API** — in `app/mocked/api/<resource>.ts`:
   ```ts
   export async function fetch<Resource>(): Promise<<Type>> {
     return mockFetch(<resource>Data);
   }
   ```
   `mockFetch` adds the 300ms delay and `structuredClone`s the data (callers get a copy).
4. **Hook** — in `app/mocked/hooks/use<Resource>.ts`, wrap the fetch in `useCallback`,
   pass to `useAsync`, reshape with safe defaults:
   ```ts
   const load = useCallback(() => fetch<Resource>(), []);
   const { data, isLoading, error, refetch } = useAsync(load);
   return { <resource>: data ?? null, isLoading, error, refetch };
   ```
   For multiple parallel sources use `Promise.all` inside `load` (see
   [useEmployees.ts](../../app/mocked/hooks/useEmployees.ts)).
5. **Test** the hook — mirror
   [useEmployees.test.ts](../../app/mocked/hooks/useEmployees.test.ts).

> When a real backend arrives, only `mocked/api/` (and maybe `mocked/data/`) changes —
> the hook signature and everything above it stays the same.

---

## 6. Add / change a translation

- Every visible string is a key resolved by `t()`. **Never hardcode user-facing text.**
- Add the key to **both** [de.json](../../app/i18n/locales/de.json) and
  [en.json](../../app/i18n/locales/en.json) — `de` is the default and fallback, so a
  missing `en` key silently falls back to German (easy to miss).
- Use the existing nesting (`dashboard.*`, `employees.*`, `common.*`, `nav.*`).
- Interpolation uses `{{name}}`: `t("employees.table.title", { count })` against
  `"All employees ({{count}})"`.
- Data that needs translating stores a `*Key`, not text — the component calls
  `t(item.labelKey)`.

### Add a new locale

1. Create `app/i18n/locales/<lang>.json` with the full key set.
2. Register it in [i18n.ts](../../app/i18n/i18n.ts) (`resources`) and add it to
   `LANGUAGES` in [constants/preferences.ts](../../app/constants/preferences.ts) and the
   language switcher.

---

## 7. Wire up a row action (edit / view / delete)

The handlers already thread through as optional props but are currently unset.

1. `EmployeesTable` accepts `onEdit` / `onView` / `onDelete` and passes them to
   [EmployeeRowActions](../../app/features/employees/components/EmployeeRowActions.tsx).
2. Implement the handlers in
   [EmployeesPage.tsx](../../app/features/employees/EmployeesPage.tsx) and pass them to
   `<EmployeesTable onEdit={…} … />`. For navigation use React Router's `Link`/`navigate`;
   for mutations, add an API function under `mocked/api/` and refetch on success.

---

## Definition of done

```bash
pnpm typecheck   # strict, no `any`, route types regenerated
pnpm lint
pnpm test        # add/extend tests for new logic
pnpm build
```

All green, no new console errors/warnings, both locales updated, no `className`/`style`
on Unity UI components. See [conventions.md](./conventions.md) for the full checklist.
