import { useState } from "react";
import { Stack } from "@zvoove/unity-ui";

import { ErrorState } from "../../components/feedback/ErrorState";
import { useEmployees } from "../../mocked/hooks/useEmployees";
import { ColumnVisibilityMenu } from "./components/ColumnVisibilityMenu";
import { EmployeesHeader } from "./components/EmployeesHeader";
import { EmployeesTable } from "./components/EmployeesTable";
import { EmployeesToolbar } from "./components/EmployeesToolbar";
import { useEmployeeFilters } from "./hooks/useEmployeeFilters";
import type { EmployeeColumnId } from "./lib/columns";

/**
 * Employees page. Loads data, wires up search/filter/sort logic and column
 * visibility, and composes the table. Handles loading and error states.
 */
export function EmployeesPage() {
  const { employees, filters, isLoading, error, refetch } = useEmployees();
  const {
    search,
    setSearch,
    active,
    toggle,
    reset,
    sort,
    setSort,
    hasActiveFilters,
    filtered,
  } = useEmployeeFilters(employees, filters);

  const [hiddenColumns, setHiddenColumns] = useState<EmployeeColumnId[]>([]);

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <Stack direction="column" gap="lg" padding="lg" width="100%">
      <EmployeesHeader />

      <EmployeesTable
        employees={filtered}
        loading={isLoading}
        hiddenColumns={hiddenColumns}
        sort={sort}
        onSortChange={setSort}
        toolbar={
          filters && (
            <EmployeesToolbar
              search={search}
              onSearchChange={setSearch}
              filters={filters}
              active={active}
              onToggle={toggle}
              hasActiveFilters={hasActiveFilters}
              onReset={reset}
            />
          )
        }
        actions={
          <ColumnVisibilityMenu
            hiddenColumns={hiddenColumns}
            onChange={setHiddenColumns}
          />
        }
      />
    </Stack>
  );
}
