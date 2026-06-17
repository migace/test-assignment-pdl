# Plan implementacji

> **Historical session record — not current truth.** This is the plan that was
> executed; the app now exists. For the current architecture and how to extend it,
> read [README.md](./README.md) → [architecture.md](./architecture.md) /
> [recipes.md](./recipes.md).

> Cel: rozwiązanie na poziomie *principal* — czytelna architektura, separacja
> warstw, typy, i18n, stany loading/error/empty, responsywność i wybrane bonusy.
> Kontekst i decyzje: [00-findings.md](./00-findings.md).

## Zasady przewodnie

1. **Cienkie route'y, gruba warstwa feature.** `routes/home.tsx` i `routes/users.tsx`
   tylko re-eksportują strony z `app/features/*`. Logika i kompozycja w featurze.
2. **Separacja warstw:** dane (`useDashboard`/`useEmployees`) → logika prezentacji
   (`useEmployeeFilters`) → komponenty prezentacyjne (czyste, sterowane propsami).
3. **DRY na poziomie data-fetchingu:** jeden generyczny `useAsync` zasila oba hooki.
4. **Wszystko z unity-ui**, wszystkie teksty przez `t()`, żadnych `className` na
   komponentach unity-ui.
5. **Typy bez `any`**, `pnpm typecheck` musi przechodzić. Brak błędów w konsoli.

## Struktura plików

```
app/
├─ hooks/
│  └─ useAsync.ts                  # generyczny: {data,isLoading,error,refetch}
├─ mocked/hooks/
│  ├─ useDashboard.ts              # implementacja przez useAsync (Task 0)
│  └─ useEmployees.ts              # implementacja przez useAsync (Task 0)
├─ components/feedback/
│  └─ ErrorState.tsx               # współdzielony błąd + retry (InfoBox + Button)
├─ features/
│  ├─ dashboard/
│  │  ├─ Dashboard.tsx             # orkiestracja: loading/error/sekcje (Task 1)
│  │  ├─ components/
│  │  │  ├─ DashboardHeader.tsx    # tytuł, opis, akcja → /users
│  │  │  ├─ KpiCards.tsx           # responsywny Grid kart KPI
│  │  │  ├─ ActivityFeed.tsx       # List + Avatar
│  │  │  ├─ UpcomingEvents.tsx     # List + data + Tag
│  │  │  ├─ OnboardingProgress.tsx # ProgressIndicator
│  │  │  └─ DashboardSkeleton.tsx  # Skeleton dla całej strony
│  │  └─ index.ts
│  └─ employees/
│     ├─ EmployeesPage.tsx         # orkiestracja: hook danych + filtry + tabela
│     ├─ components/
│     │  ├─ EmployeesToolbar.tsx   # search (TextField) + chipy filtrów + kolumny
│     │  ├─ FilterChip.tsx         # Chip + PopUpMenu (single-select, toggle)
│     │  ├─ EmployeesTable.tsx     # Table: kolumny + render komórek
│     │  ├─ EmployeeStatusTag.tsx  # status → kolorowy Tag
│     │  ├─ EmployeeRowActions.tsx # PopUpMenu edit/view/delete
│     │  └─ EmployeesTableSkeleton.tsx
│     ├─ hooks/
│     │  └─ useEmployeeFilters.ts  # search+filtry+sort → przefiltrowana lista (Task 3)
│     ├─ lib/
│     │  ├─ status.ts              # EMPLOYEE_STATUS: status → {color,labelKey}
│     │  └─ filters.ts            # predykaty per-kategoria + yearOf + sort dat
│     └─ index.ts
└─ routes/
   ├─ home.tsx                     # export { Dashboard as default }
   └─ users.tsx                    # export { EmployeesPage as default }
```

## Task 0 — hooki danych

`app/hooks/useAsync.ts` — generyczny primitive:

```ts
function useAsync<T>(fn: () => Promise<T>): {
  data: T | null; isLoading: boolean; error: Error | null; refetch: () => void;
}
```

- `useState` dla data/isLoading/error, `useCallback(load)`, `useEffect(load)`.
- `refetch = load` (stabilne).
- Guard przed set-state po unmount (flaga `active` / ignorowanie nieaktualnego wywołania)
  oraz `error instanceof Error`.

`useDashboard()` = `useAsync(fetchDashboard)`, mapowane na `{ dashboard, ... }`.
`useEmployees()` = `useAsync(() => Promise.all([fetchEmployees, fetchEmployeeFilters]))`,
rozpakowane na `{ employees, filters, ... }`. **`Promise.all`** = równoległe pobranie.
Zwracane kształty 1:1 z istniejącymi typami stubów.

## Task 1 — Dashboard

`Dashboard.tsx`:
- `const { dashboard, isLoading, error, refetch } = useDashboard();`
- `error` → `<ErrorState onRetry={refetch}/>`; `isLoading || !dashboard` → `<DashboardSkeleton/>`.
- Inaczej: `Stack` (column, gap) z sekcjami:
  - `DashboardHeader` — `Typography` (display/headline + body) + `Button` (`linkComponent={Link}`, href `/users`).
  - `AnnouncementBanner` — `InfoBox message={t(dashboard.announcementKey)}`.
  - `KpiCards` — `Grid columns={{minimum:1,tablet:2,desktop:4}}`; karta = `Icon`, label `t(kpi.labelKey)`, `value`, `Tag color={kpi.changeColor} label={kpi.change}`.
  - `ActivityFeed` — `Card` + `List` (Avatar z inicjałami + `t(actionKey)` + `t(timeKey)`).
  - `UpcomingEvents` — `Card` + `List` (`titleKey`, `date`, `Tag color={tagColor} label={t(tagLabelKey)}`).
  - `OnboardingProgress` — `Card` + per krok `t(labelKey)` + `ProgressIndicator value`.

## Task 2 — tabela pracowników

`EmployeesTable.tsx`:
- `columns` zdefiniowane `as const` (typowanie generyczne Table): name, vorname, beruf,
  telefon, plz, eintritt, ueberlassen, status, actions. `orderable` na sortowalnych.
- `data` = mapowanie `Employee[]` → `TableRowData`: komórka `name` = `Avatar`+`Typography`,
  `status` = `<EmployeeStatusTag/>`, `actions` = `<EmployeeRowActions/>`.
- propsy: `loading`, `title` (z licznikiem), `emptyState`, `filters` (toolbar), `orderBy`/`onOrderByChange`, `hiddenColumns`.
- `EmployeeStatusTag` — z `lib/status.ts` (`Record<EmployeeStatus,{color,labelKey}>`),
  obsługa wszystkich 5 statusów.
- `EmployeeRowActions` — `PopUpMenu` z `edit`/`view`/`delete` (na razie no-op/console;
  delete można podpiąć później). Trigger: `Button` ikonowy `more-vertical`.

## Task 3 — filtry (custom hook)

`hooks/useEmployeeFilters.ts` — przyjmuje `employees`, zwraca:
```ts
{ search, setSearch, active, toggle, filtered, sort, setSort, reset }
```
- `active: Partial<Record<FilterKey, string>>` — wybrany `option.value` per kategoria.
- `toggle(key, value)` — ustawia lub czyści (klik w aktywne = deselekcja).
- `filtered = useMemo(...)` zależne od `[employees, search, active, sort]`:
  1. search: `${nachname} ${vorname}`.toLowerCase().includes(query) (case-insensitive),
  2. AND po aktywnych kategoriach (predykaty z `lib/filters.ts`),
  3. sortowanie (komparator string / dat).
- `lib/filters.ts` — `yearOf`, `compareDates`, mapa predykatów per-kategoria
  (patrz tabela w findings).

`EmployeesToolbar`:
- `TextField` (`icon="search"`, `clearable`) — search.
- `FilterChip` ×5 (beruf/plz/eintritt/ueberlassen/status): `Chip type="filter"`
  + `PopUpMenu selectable="single"`; label chipa = nazwa kategorii lub wybrana opcja;
  `variant="primary"` gdy aktywny.
- Tytuł tabeli: `t("employees.table.title", { count: filtered.length })` → np.
  „Alle Mitarbeitenden (8)".

## i18n — dopisanie kluczy

Dodać do `de.json` (główny) i `en.json` pełne gałęzie `dashboard.*` i `employees.*`
pokrywające wszystkie `*Key` z danych + etykiety kolumn/filtrów/akcji/statusów +
`employees.table.title` z interpolacją `{{count}}` + `employees.empty` + `common.error/retry`.

## Bonusy (w zakresie)

- **Responsywność** — Grid/Stack z propsami breakpointowymi.
- **Separacja logiki filtrów** — dedykowany `useEmployeeFilters` (wymaganie bonusowe).
- **Sortowanie** — `orderBy`/`onOrderByChange` + komparator dat.
- **Widoczność kolumn** — `PopUpMenu` (multi) sterujący `hiddenColumns`.
- **Stany empty/error** — `ErrorState` + `emptyState` tabeli + empty dashboard.

Bonusy poza tym PR (do omówienia / opcjonalnie): deploy (Vercel), CI (GitHub Actions),
`AI_SESSION.md` z historią promptów.

## Kolejność realizacji

1. `useAsync` + Task 0 (oba hooki) — fundament.
2. i18n: dopisać klucze DE/EN.
3. `lib/status.ts`, `lib/filters.ts`, `ErrorState`.
4. Dashboard (komponenty + skeleton) → `home.tsx`.
5. Employees: tabela + status tag + row actions + skeleton.
6. `useEmployeeFilters` + toolbar (search, chipy, licznik) → `users.tsx`.
7. Bonusy: sort, widoczność kolumn, responsywność.
8. `pnpm typecheck` + `pnpm build` + smoke test (`pnpm dev`), zero błędów w konsoli.

## Definicja ukończenia

Wszystkie checkboxy z sekcji *Acceptance Criteria* w README + przechodzący
`pnpm typecheck`, czysta konsola, spójny wygląd z referencją.
