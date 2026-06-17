import { useTranslation } from "react-i18next";
import { Button, Stack, TextField } from "@zvoove/unity-ui";

import type { EmployeeFilters } from "../../../mocked/types/employee";
import type { ActiveFilters, FilterKey } from "../lib/filters";
import { FilterChip } from "./FilterChip";

/** Filter categories rendered as chips, in display order. */
const FILTER_KEYS: FilterKey[] = [
  "beruf",
  "plz",
  "eintritt",
  "ueberlassen",
  "status",
];

type EmployeesToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  filters: EmployeeFilters;
  active: ActiveFilters;
  onToggle: (key: FilterKey, value: string) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
};

/**
 * Search field + chip-based filter menus + reset action. Lays out vertically on
 * mobile and horizontally (wrapping) on larger screens.
 */
export function EmployeesToolbar({
  search,
  onSearchChange,
  filters,
  active,
  onToggle,
  hasActiveFilters,
  onReset,
}: EmployeesToolbarProps) {
  const { t } = useTranslation();

  return (
    <Stack direction="column" gap="sm" width="100%">
      <TextField
        label={t("employees.filters.search")}
        hideLabel
        name="employee-search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={t("employees.filters.search")}
        icon="search"
        iconPosition="left"
        clearable
      />
      <Stack direction="row" gap="sm" wrap="wrap" align="center">
        {FILTER_KEYS.map((key) => (
          <FilterChip
            key={key}
            label={t(`employees.filters.${key}`)}
            options={filters[key]}
            selectedValue={active[key]}
            onSelect={(value) => onToggle(key, value)}
          />
        ))}
        {hasActiveFilters && (
          <Button variant="text" icon="close" size="sm" onClick={onReset}>
            {t("employees.filters.reset")}
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
