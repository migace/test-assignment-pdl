# Findings — analiza repozytorium (ustalenia przed implementacją)

> **Historical session record — not current truth.** Describes the starter repo
> before implementation. For the current app and how to extend it, read
> [README.md](./README.md) → [architecture.md](./architecture.md) /
> [recipes.md](./recipes.md) / [conventions.md](./conventions.md).

> Dokument roboczy. Spisane fakty o kodzie i decyzje, na których opiera się plan
> ([01-plan.md](./01-plan.md)). Trzymane w repo dla transparentności pracy z AI.

## Stack

- **React Router v7** w trybie *framework* (SSR + `react-router typegen`). Strony to
  moduły route'ów renderowane w `<Outlet/>` wewnątrz gotowego `Layout`.
- **React 19**, **TypeScript 5.9** (strict), **Tailwind v4**, **Vite 8**, **Node 24**.
- **@zvoove/unity-ui 2.33** — biblioteka komponentów. Cała UI ma pochodzić stąd.
  Style są już podpięte w `app/app.css` (`theme.css` + `unity-ui.css`).
- **react-i18next** — i18n DE/EN, język domyślny **DE** (`fallbackLng: de`).

## Co jest gotowe (nie ruszamy)

- `app/components/Layout/` — nawigacja boczna, breadcrumbs, top bar, motyw, język.
- `app/routes.ts`, `app/routes/app-layout.tsx` — routing i wrapper layoutu.
- `app/mocked/api/` — `fetchDashboard()`, `fetchEmployees()`, `fetchEmployeeFilters()`.
  Wszystkie przez `mockFetch()` → `setTimeout 300ms` + `structuredClone` (zwraca kopię).
- `app/mocked/data/`, `app/mocked/types/` — dane i typy.

## Co trzeba zbudować

- **Task 0** — implementacja stubów `useDashboard()` / `useEmployees()`.
- **Task 1** — Dashboard (`routes/home.tsx`).
- **Task 2** — Lista pracowników + tabela (`routes/users.tsx`).
- **Task 3** — działające filtry (search + chipy, AND-logika, licznik, toggle).

## ⚠️ Rozjazdy README ↔ kod (ważne na rozmowę)

1. **Route to `/users`, nie `/employees`.** README mówi `/employees` i `employees.tsx`,
   ale `app/routes.ts` rejestruje `route("users", "routes/users.tsx")`, a `Layout`
   linkuje do `/users`. Pracujemy w `routes/users.tsx`; przyciski "do pracowników"
   linkują do `/users`.
2. **Tłumaczenia NIE są kompletne.** README twierdzi, że locale zawierają "every
   translation key you need" — nieprawda. `de.json`/`en.json` mają tylko
   `nav.*`, `language.*`, `user.*`. Wszystkie klucze `dashboard.*` i `employees.*`,
   na które wskazują dane (`labelKey`, `actionKey`, `announcementKey`, ...), **trzeba
   dopisać samodzielnie**. Bez tego `t("dashboard.kpis.employees")` zwróci goły klucz.
3. **`EmployeeStatus` ma 5 wartości, ale filtr statusu tylko 4.** Typ i dane zawierają
   `bewerber-cockpit`, którego nie ma w `employeeFiltersData.status`. Tag musi obsłużyć
   wszystkie 5; filtr po statusie operuje na dostarczonych 4.

## Mapowanie filtr → dane (sedno Task 3)

Wartości opcji filtra **nie zawsze** równają się wartościom w danych:

| Kategoria      | `option.value` | pole w `Employee` | reguła dopasowania                          |
| -------------- | -------------- | ----------------- | ------------------------------------------- |
| `beruf`        | slug `stapler` | `beruf` (pełna nazwa) | `emp.beruf === option.label`             |
| `plz`          | `89765`        | `plz`             | `emp.plz === option.value`                  |
| `eintritt`     | rok `2024`     | `eintritt` (`dd.mm.yyyy`) | `yearOf(emp.eintritt) === option.value` |
| `ueberlassen`  | rok `2027`     | `ueberlassen`     | `yearOf(emp.ueberlassen) === option.value`  |
| `status`       | `mitarbeiter`  | `status`          | `emp.status === option.value`               |

`yearOf("26.12.2025") === "2025"` (ostatni segment po `.`).
Wniosek: predykat per-kategoria, nie jeden globalny `===`. To celowo zastawiona pułapka.

## Kluczowe API unity-ui (zweryfikowane w `dist/llms.txt` + `dist/unity-ui.d.ts`)

- **Nie** przekazywać `className`/`style` do komponentów unity-ui (mają własne propsy +
  tokeny). Tailwind z tokenami tylko na natywnych elementach, gdy brak komponentu.
- `Stack` — domyślny `align="baseline"`, ZAWSZE ustawiać `align` jawnie przy centrowaniu.
- `Grid` `columns={{ minimum, tablet, desktop }}` — responsywne kolumny (KPI 1/2/4).
- `InfoBox` — tekst przez prop **`message`** (string), nie children.
- `Tag` — `color: 'green'|'yellow'|'pink'|'steel-blue'|'error'|'primary'|'neutral'`,
  `variant: 'solid'|'outlined'|'ghost'`. Idealne na status + KPI change.
- `Chip` — `type="filter"`, `showDropdownIcon`, `variant` (np. `primary` gdy aktywny).
- `PopUpMenu` — `items: PopUpMenuItem[]`, `selectable="single"`, `selectedItem`,
  `onItemClick(item)`; trigger to children (np. `<Chip/>` lub `<Button/>`). To baza
  zarówno dla menu filtrów, jak i dla akcji w wierszu (edit/view/delete).
- `Table` — typowany generycznie po `columns` (`as const`):
  `columns: TableColumnProps[]` (`{ id, label, orderable?, align?, width? }`),
  `data: TableRowData[]` = obiekty kluczowane `id` kolumny, wartości to `ReactNode`
  (więc komórka może być `Avatar`+nazwa, `Tag`, `PopUpMenu`).
  Sortowanie: `orderBy={{ column, direction }}` + `onOrderByChange({columnId,direction})`.
  Ukrywanie kolumn: `hiddenColumns: ColumnId[]`. `loading`, `emptyState`, `title`,
  `actions`, `filters` — wbudowane sloty.
- `List` — `items: { id, content: ReactNode, ...elementProps }[]`, `showDividers`.
  Użyjemy do activity feed i upcoming events.
- `Avatar` — `image` ⇒ typ `image` automatycznie; bez obrazka `type="initials"` + `name`.
- `Skeleton`, `ProgressIndicator` (`value` 0–100, `variant="linear"`).
- Ikony: nazwy semantyczne (string), np. `users`, `job`, `vacation`, `edit`, `delete`,
  `show`, `search`, `filter`, `columns`. (`icon`/`changeColor` w danych są już typowane.)

## Sortowanie dat

`eintritt`/`ueberlassen` to stringi `dd.mm.yyyy` — sort leksykalny byłby błędny.
Komparator parsuje do `yyyymmdd` (number) przed porównaniem.
