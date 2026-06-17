import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { employeeFiltersData, employeesData } from "../data/employees";
import { useEmployees } from "./useEmployees";

vi.mock("../api/employees", () => ({
  fetchEmployees: vi.fn(),
  fetchEmployeeFilters: vi.fn(),
}));

// Imported after the mock so we get the mocked implementations.
import { fetchEmployees, fetchEmployeeFilters } from "../api/employees";

describe("useEmployees", () => {
  beforeEach(() => {
    vi.mocked(fetchEmployees).mockResolvedValue(employeesData);
    vi.mocked(fetchEmployeeFilters).mockResolvedValue(employeeFiltersData);
  });

  it("starts loading with empty defaults", () => {
    const { result } = renderHook(() => useEmployees());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.employees).toEqual([]);
    expect(result.current.filters).toBeNull();
  });

  it("loads employees and filters, then clears loading", async () => {
    const { result } = renderHook(() => useEmployees());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.employees).toEqual(employeesData);
    expect(result.current.filters).toEqual(employeeFiltersData);
    expect(result.current.error).toBeNull();
  });

  it("fetches the list and the filters in parallel", async () => {
    const { result } = renderHook(() => useEmployees());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(fetchEmployees).toHaveBeenCalledTimes(1);
    expect(fetchEmployeeFilters).toHaveBeenCalledTimes(1);
  });

  it("surfaces errors from the API", async () => {
    vi.mocked(fetchEmployees).mockRejectedValue(new Error("network"));
    const { result } = renderHook(() => useEmployees());

    await waitFor(() => expect(result.current.error).toEqual(new Error("network")));
    expect(result.current.employees).toEqual([]);
  });
});
