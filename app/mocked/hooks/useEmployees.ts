import { useCallback } from "react";

import { useAsync } from "../../hooks/useAsync";
import { fetchEmployees, fetchEmployeeFilters } from "../api/employees";
import type { Employee, EmployeeFilters } from "../types/employee";

type UseEmployeesResult = {
  employees: Employee[];
  filters: EmployeeFilters | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
};

type EmployeesPayload = {
  employees: Employee[];
  filters: EmployeeFilters;
};

/**
 * Loads the employee list and the available filter options from the mock API.
 *
 * Both requests are fired in parallel via `Promise.all` so the page waits for
 * the slower of the two rather than their sum. The full, unfiltered list is
 * returned — filtering is the consumer's responsibility (see `useEmployeeFilters`).
 */
export function useEmployees(): UseEmployeesResult {
  const load = useCallback(async (): Promise<EmployeesPayload> => {
    const [employees, filters] = await Promise.all([
      fetchEmployees(),
      fetchEmployeeFilters(),
    ]);
    return { employees, filters };
  }, []);

  const { data, isLoading, error, refetch } = useAsync(load);

  return {
    employees: data?.employees ?? [],
    filters: data?.filters ?? null,
    isLoading,
    error,
    refetch,
  };
}
