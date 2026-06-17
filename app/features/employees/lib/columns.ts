import type { SortColumn } from "../hooks/useEmployeeFilters";

export type EmployeeColumnId =
  | SortColumn
  | "telefon"
  | "actions";

export type EmployeeColumnMeta = {
  id: EmployeeColumnId;
  /** i18n key for the column header. */
  labelKey: string;
  /** Whether the column supports sorting. */
  orderable: boolean;
  /** Whether the column can be hidden via the column-visibility menu. */
  toggleable: boolean;
  align?: "left" | "center" | "right";
};

/**
 * Single source of truth for the employees table columns. Drives both the
 * Table column definitions and the column-visibility menu.
 */
export const EMPLOYEE_COLUMNS: EmployeeColumnMeta[] = [
  { id: "name", labelKey: "employees.columns.name", orderable: true, toggleable: false },
  { id: "vorname", labelKey: "employees.columns.vorname", orderable: true, toggleable: true },
  { id: "beruf", labelKey: "employees.columns.beruf", orderable: true, toggleable: true },
  { id: "telefon", labelKey: "employees.columns.telefon", orderable: false, toggleable: true },
  { id: "plz", labelKey: "employees.columns.plz", orderable: true, toggleable: true },
  { id: "eintritt", labelKey: "employees.columns.eintritt", orderable: true, toggleable: true },
  { id: "ueberlassen", labelKey: "employees.columns.ueberlassen", orderable: true, toggleable: true },
  { id: "status", labelKey: "employees.columns.status", orderable: true, toggleable: true },
  { id: "actions", labelKey: "employees.columns.actions", orderable: false, toggleable: false, align: "right" },
];
