import type {
  Employee,
  EmployeeFilters,
} from "../../../mocked/types/employee";

/** Filterable employee fields that have a chip-based filter menu. */
export type FilterKey = keyof EmployeeFilters;

/** Active selection: one chosen option value per filter category (or none). */
export type ActiveFilters = Partial<Record<FilterKey, string>>;

/**
 * Extracts the four-digit year from a `dd.mm.yyyy` date string.
 * Returns the raw input if it doesn't match, so matching simply fails safely.
 */
export function yearOf(date: string): string {
  const parts = date.split(".");
  return parts.length === 3 ? parts[2] : date;
}

/**
 * Converts a `dd.mm.yyyy` date string into a sortable `yyyymmdd` number.
 * Lexical sorting of the raw string would be wrong (day-first ordering).
 */
export function dateToSortable(date: string): number {
  const [day, month, year] = date.split(".");
  if (!day || !month || !year) return 0;
  return Number(`${year}${month.padStart(2, "0")}${day.padStart(2, "0")}`);
}

/**
 * Predicate per filter category. The selected `value` comes from the filter
 * option list (`useEmployees().filters`), whose shape does NOT always equal the
 * employee field:
 *  - `beruf`: option value is a slug, so we match against the option *label*.
 *  - `eintritt` / `ueberlassen`: option value is a year, the field a full date.
 *  - `plz` / `status`: option value equals the field directly.
 */
const PREDICATES: Record<
  FilterKey,
  (employee: Employee, value: string, filters: EmployeeFilters) => boolean
> = {
  beruf: (employee, value, filters) => {
    const option = filters.beruf.find((o) => o.value === value);
    return option ? employee.beruf === option.label : false;
  },
  plz: (employee, value) => employee.plz === value,
  eintritt: (employee, value) => yearOf(employee.eintritt) === value,
  ueberlassen: (employee, value) => yearOf(employee.ueberlassen) === value,
  status: (employee, value) => employee.status === value,
};

/**
 * Returns true when the employee matches every active filter (AND logic).
 * Inactive categories are skipped.
 */
export function matchesFilters(
  employee: Employee,
  active: ActiveFilters,
  filters: EmployeeFilters,
): boolean {
  return (Object.keys(active) as FilterKey[]).every((key) => {
    const value = active[key];
    if (!value) return true;
    return PREDICATES[key](employee, value, filters);
  });
}

/**
 * Case-insensitive search over last name + first name.
 */
export function matchesSearch(employee: Employee, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return `${employee.nachname} ${employee.vorname}`.toLowerCase().includes(q);
}
