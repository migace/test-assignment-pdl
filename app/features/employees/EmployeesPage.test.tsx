import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Initialise i18n so `t()` returns the real German copy we assert against.
import "../../i18n/i18n";
import {
  employeeFiltersData,
  employeesData,
} from "../../mocked/data/employees";
import { EmployeesPage } from "./EmployeesPage";

// Mock the API layer (not the hook) so the real useEmployees → filtering → table
// wiring is exercised end-to-end, including the async loading transition.
// The chip-filter combinatorics (AND logic, toggle, date/beruf matching) are
// covered exhaustively at the unit level in lib/filters.test.ts and
// hooks/useEmployeeFilters.test.ts; here we assert the user-facing flow.
vi.mock("../../mocked/api/employees", () => ({
  fetchEmployees: vi.fn(),
  fetchEmployeeFilters: vi.fn(),
}));

import { fetchEmployees, fetchEmployeeFilters } from "../../mocked/api/employees";

function renderPage() {
  return render(
    <MemoryRouter>
      <EmployeesPage />
    </MemoryRouter>,
  );
}

describe("Employees page (integration)", () => {
  beforeEach(() => {
    vi.mocked(fetchEmployees).mockResolvedValue(employeesData);
    vi.mocked(fetchEmployeeFilters).mockResolvedValue(employeeFiltersData);
  });

  afterEach(cleanup);

  it("shows a loading state first, then the table with all employees", async () => {
    renderPage();

    // Table body is loading — no employee rows yet.
    expect(screen.queryByText("Buckmaster")).toBeNull();

    // Data arrives and rows render.
    expect(await screen.findByText("Buckmaster")).toBeTruthy();
    expect(screen.getByText("Abaza")).toBeTruthy();

    // Title reflects the full, unfiltered count.
    expect(screen.getByText("Alle Mitarbeitenden (12)")).toBeTruthy();
  });

  it("renders every table column header", async () => {
    renderPage();
    await screen.findByText("Buckmaster");

    // Some labels (Beruf, Status, …) also appear as filter-chip labels, so we
    // assert presence rather than uniqueness.
    for (const header of [
      "Name",
      "Vorname",
      "Beruf",
      "Telefonnummer",
      "Postleitzahl",
      "Eintrittsdatum",
      "Überlassen bis",
      "Status",
      "Aktionen",
    ]) {
      expect(screen.getAllByText(header).length).toBeGreaterThan(0);
    }
  });

  it("filters by name (case-insensitive) and updates the count", async () => {
    renderPage();
    await screen.findByText("Buckmaster");

    fireEvent.change(screen.getByPlaceholderText("Nach Name suchen"), {
      target: { value: "BUCK" },
    });

    expect(screen.getByText("Buckmaster")).toBeTruthy();
    expect(screen.queryByText("Abazi")).toBeNull();
    expect(screen.getByText("Alle Mitarbeitenden (1)")).toBeTruthy();
  });

  it("shows the empty state when nothing matches", async () => {
    renderPage();
    await screen.findByText("Buckmaster");

    fireEvent.change(screen.getByPlaceholderText("Nach Name suchen"), {
      target: { value: "zzzzz" },
    });

    expect(screen.getByText("Alle Mitarbeitenden (0)")).toBeTruthy();
    expect(screen.getByText("Keine Mitarbeitenden gefunden.")).toBeTruthy();
  });
});
