import { describe, expect, it } from "vitest";

import {
  employeeFiltersData,
  employeesData,
} from "../../../mocked/data/employees";
import type { Employee } from "../../../mocked/types/employee";
import {
  dateToSortable,
  matchesFilters,
  matchesSearch,
  yearOf,
} from "./filters";

const buckmaster = employeesData[0]; // Staplerfahrer/in, 89765, 26.12.2025, mitarbeiter

describe("yearOf", () => {
  it("extracts the year from a dd.mm.yyyy date", () => {
    expect(yearOf("26.12.2025")).toBe("2025");
    expect(yearOf("01.01.2024")).toBe("2024");
  });

  it("returns the raw input for malformed dates so matching fails safely", () => {
    expect(yearOf("not-a-date")).toBe("not-a-date");
  });
});

describe("dateToSortable", () => {
  it("converts dd.mm.yyyy into a comparable yyyymmdd number", () => {
    expect(dateToSortable("26.12.2025")).toBe(20251226);
    expect(dateToSortable("01.01.2024")).toBe(20240101);
  });

  it("orders chronologically, not lexically", () => {
    // Lexical string sort would put "26.12.2025" before "01.01.2024".
    expect(dateToSortable("01.01.2024")).toBeLessThan(dateToSortable("26.12.2025"));
  });

  it("returns 0 for malformed input", () => {
    expect(dateToSortable("oops")).toBe(0);
  });
});

describe("matchesSearch", () => {
  it("matches on last name, case-insensitively", () => {
    expect(matchesSearch(buckmaster, "buck")).toBe(true);
    expect(matchesSearch(buckmaster, "BUCK")).toBe(true);
  });

  it("matches on first name", () => {
    expect(matchesSearch(buckmaster, "alex")).toBe(true);
  });

  it("returns true for an empty / whitespace query", () => {
    expect(matchesSearch(buckmaster, "")).toBe(true);
    expect(matchesSearch(buckmaster, "   ")).toBe(true);
  });

  it("returns false when nothing matches", () => {
    expect(matchesSearch(buckmaster, "zzz")).toBe(false);
  });
});

describe("matchesFilters", () => {
  it("matches beruf by the option LABEL, not its slug value", () => {
    // Option value is the slug "stapler"; the employee field is the full label.
    expect(matchesFilters(buckmaster, { beruf: "stapler" }, employeeFiltersData)).toBe(true);
    expect(matchesFilters(buckmaster, { beruf: "elektriker" }, employeeFiltersData)).toBe(false);
  });

  it("matches plz and status directly by value", () => {
    expect(matchesFilters(buckmaster, { plz: "89765" }, employeeFiltersData)).toBe(true);
    expect(matchesFilters(buckmaster, { plz: "00000" }, employeeFiltersData)).toBe(false);
    expect(matchesFilters(buckmaster, { status: "mitarbeiter" }, employeeFiltersData)).toBe(true);
    expect(matchesFilters(buckmaster, { status: "bewerber" }, employeeFiltersData)).toBe(false);
  });

  it("matches eintritt / ueberlassen by the year extracted from the date", () => {
    expect(matchesFilters(buckmaster, { eintritt: "2025" }, employeeFiltersData)).toBe(true);
    expect(matchesFilters(buckmaster, { eintritt: "2024" }, employeeFiltersData)).toBe(false);
    expect(matchesFilters(buckmaster, { ueberlassen: "2031" }, employeeFiltersData)).toBe(true);
  });

  it("combines multiple active categories with AND logic", () => {
    expect(
      matchesFilters(
        buckmaster,
        { status: "mitarbeiter", plz: "89765" },
        employeeFiltersData,
      ),
    ).toBe(true);

    // One mismatching category fails the whole match.
    expect(
      matchesFilters(
        buckmaster,
        { status: "mitarbeiter", plz: "00000" },
        employeeFiltersData,
      ),
    ).toBe(false);
  });

  it("ignores undefined / empty categories", () => {
    const noFilters: Partial<Record<string, string>> = {};
    expect(matchesFilters(buckmaster, noFilters, employeeFiltersData)).toBe(true);
    expect(
      matchesFilters(buckmaster, { beruf: undefined }, employeeFiltersData),
    ).toBe(true);
  });
});

describe("integration: filtering the real dataset", () => {
  const filterAll = (active: Parameters<typeof matchesFilters>[1]): Employee[] =>
    employeesData.filter((e) => matchesFilters(e, active, employeeFiltersData));

  it("filters by status across the full list", () => {
    const mitarbeiter = filterAll({ status: "mitarbeiter" });
    expect(mitarbeiter.length).toBe(5);
    expect(mitarbeiter.every((e) => e.status === "mitarbeiter")).toBe(true);
  });

  it("filters by entry year", () => {
    const entered2025 = filterAll({ eintritt: "2025" });
    expect(entered2025.every((e) => yearOf(e.eintritt) === "2025")).toBe(true);
    expect(entered2025.length).toBeGreaterThan(0);
  });
});
