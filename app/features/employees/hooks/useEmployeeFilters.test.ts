import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  employeeFiltersData,
  employeesData,
} from "../../../mocked/data/employees";
import { yearOf } from "../lib/filters";
import { useEmployeeFilters } from "./useEmployeeFilters";

const setup = () =>
  renderHook(() => useEmployeeFilters(employeesData, employeeFiltersData));

describe("useEmployeeFilters", () => {
  it("returns the full list unchanged by default", () => {
    const { result } = setup();
    expect(result.current.filtered).toHaveLength(employeesData.length);
    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.sort).toBeNull();
  });

  it("filters by case-insensitive name search", () => {
    const { result } = setup();

    act(() => result.current.setSearch("ACKERMANN"));

    expect(result.current.filtered).toHaveLength(8);
    expect(
      result.current.filtered.every((e) => e.nachname === "Ackermann"),
    ).toBe(true);
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it("toggles a chip filter on and off (deselect)", () => {
    const { result } = setup();

    act(() => result.current.toggle("status", "mitarbeiter"));
    expect(result.current.filtered).toHaveLength(5);
    expect(result.current.active.status).toBe("mitarbeiter");

    // Selecting the same value again clears the category.
    act(() => result.current.toggle("status", "mitarbeiter"));
    expect(result.current.filtered).toHaveLength(employeesData.length);
    expect(result.current.active.status).toBeUndefined();
  });

  it("combines search and filters with AND logic", () => {
    const { result } = setup();

    act(() => {
      result.current.setSearch("ackermann");
      result.current.toggle("status", "mitarbeiter");
    });

    // Ackermann AND mitarbeiter.
    expect(result.current.filtered).toHaveLength(4);
    expect(
      result.current.filtered.every(
        (e) => e.nachname === "Ackermann" && e.status === "mitarbeiter",
      ),
    ).toBe(true);
  });

  it("sorts by date chronologically (asc and desc)", () => {
    const { result } = setup();

    act(() => result.current.setSort({ column: "eintritt", direction: "asc" }));
    expect(yearOf(result.current.filtered[0].eintritt)).toBe("2024");
    expect(result.current.filtered[0].eintritt).toBe("07.03.2024");

    act(() => result.current.setSort({ column: "eintritt", direction: "desc" }));
    expect(result.current.filtered[0].eintritt).toBe("26.12.2025");
  });

  it("does not mutate the source array when sorting", () => {
    const { result } = setup();
    const firstBefore = employeesData[0];

    act(() => result.current.setSort({ column: "name", direction: "desc" }));

    expect(employeesData[0]).toBe(firstBefore);
  });

  it("resets search and active filters", () => {
    const { result } = setup();

    act(() => {
      result.current.setSearch("ackermann");
      result.current.toggle("status", "mitarbeiter");
    });
    expect(result.current.hasActiveFilters).toBe(true);

    act(() => result.current.reset());

    expect(result.current.search).toBe("");
    expect(result.current.active).toEqual({});
    expect(result.current.filtered).toHaveLength(employeesData.length);
  });
});
