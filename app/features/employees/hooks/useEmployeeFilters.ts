import { useCallback, useMemo, useState } from "react";

import type {
  Employee,
  EmployeeFilters,
} from "../../../mocked/types/employee";
import {
  dateToSortable,
  matchesFilters,
  matchesSearch,
  type ActiveFilters,
  type FilterKey,
} from "../lib/filters";

/** Columns the table can be sorted by. `actions`/`telefon` are excluded. */
export type SortColumn =
  | "name"
  | "vorname"
  | "beruf"
  | "plz"
  | "eintritt"
  | "ueberlassen"
  | "status";

export type SortDirection = "asc" | "desc";

export type SortState = { column: SortColumn; direction: SortDirection };

/** Value selectors per sortable column — dates use a sortable numeric form. */
const SORT_VALUE: Record<SortColumn, (e: Employee) => string | number> = {
  name: (e) => e.nachname.toLowerCase(),
  vorname: (e) => e.vorname.toLowerCase(),
  beruf: (e) => e.beruf.toLowerCase(),
  plz: (e) => e.plz,
  eintritt: (e) => dateToSortable(e.eintritt),
  ueberlassen: (e) => dateToSortable(e.ueberlassen),
  status: (e) => e.status,
};

type UseEmployeeFiltersResult = {
  search: string;
  setSearch: (value: string) => void;
  active: ActiveFilters;
  toggle: (key: FilterKey, value: string) => void;
  reset: () => void;
  sort: SortState | null;
  setSort: (sort: SortState | null) => void;
  hasActiveFilters: boolean;
  /** Search + filter + sort applied to the input list. */
  filtered: Employee[];
};

/**
 * Encapsulates all client-side list logic for the employees page: text search,
 * the chip filters (AND combined), and sorting. Kept separate from the data
 * hook so fetching and presentation logic stay decoupled and unit-testable.
 *
 * The derived list is memoized so it only recomputes when an input changes.
 */
export function useEmployeeFilters(
  employees: Employee[],
  filters: EmployeeFilters | null,
): UseEmployeeFiltersResult {
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<ActiveFilters>({});
  const [sort, setSort] = useState<SortState | null>(null);

  // Toggle semantics: selecting the active option again clears the category.
  const toggle = useCallback((key: FilterKey, value: string) => {
    setActive((prev) => ({
      ...prev,
      [key]: prev[key] === value ? undefined : value,
    }));
  }, []);

  const reset = useCallback(() => {
    setSearch("");
    setActive({});
  }, []);

  const filtered = useMemo(() => {
    const result = employees.filter(
      (employee) =>
        matchesSearch(employee, search) &&
        (filters ? matchesFilters(employee, active, filters) : true),
    );

    if (sort) {
      const select = SORT_VALUE[sort.column];
      const factor = sort.direction === "asc" ? 1 : -1;
      // Copy before sorting — never mutate the source array in place.
      result.sort((a, b) => {
        const av = select(a);
        const bv = select(b);
        if (av < bv) return -1 * factor;
        if (av > bv) return 1 * factor;
        return 0;
      });
    }

    return result;
  }, [employees, filters, search, active, sort]);

  const hasActiveFilters =
    search.trim() !== "" || Object.values(active).some(Boolean);

  return {
    search,
    setSearch,
    active,
    toggle,
    reset,
    sort,
    setSort,
    hasActiveFilters,
    filtered,
  };
}
