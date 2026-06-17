import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Initialise i18n so `t()` returns the real German copy we assert against.
import "../../i18n/i18n";
import { dashboardData } from "../../mocked/data/dashboard";
import { Dashboard } from "./Dashboard";

// Mock the API layer (not the hook) so the real useDashboard → page → section
// wiring is exercised end-to-end, including the async loading transition.
vi.mock("../../mocked/api/dashboard", () => ({
  fetchDashboard: vi.fn(),
}));

import { fetchDashboard } from "../../mocked/api/dashboard";

function renderDashboard() {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
}

describe("Dashboard page (integration)", () => {
  beforeEach(() => {
    vi.mocked(fetchDashboard).mockResolvedValue(dashboardData);
  });

  afterEach(cleanup);

  it("shows a loading skeleton first, then the loaded content", async () => {
    renderDashboard();

    // While loading, the skeleton is shown — the real heading is not yet there.
    expect(screen.queryByRole("heading", { name: "Dashboard" })).toBeNull();

    // Once the mock API resolves, the content replaces the skeleton.
    expect(
      await screen.findByRole("heading", { name: "Dashboard" }),
    ).toBeTruthy();
  });

  it("renders every dashboard section from the fetched data", async () => {
    renderDashboard();
    await screen.findByRole("heading", { name: "Dashboard" });

    // Announcement banner
    expect(screen.getByText(/Willkommen zurück!/)).toBeTruthy();

    // KPI card: value + label
    expect(screen.getByText("247")).toBeTruthy();
    expect(screen.getByText("Offene Stellen")).toBeTruthy();

    // Activity feed: actor + action
    expect(screen.getByText("Alex Buckmaster")).toBeTruthy();
    expect(screen.getByText(/hat den Vertrag unterschrieben/)).toBeTruthy();

    // Upcoming events: title, date and category tag
    expect(
      screen.getByText("Vorstellungsgespräch mit Sarah Klein"),
    ).toBeTruthy();
    expect(screen.getByText("12.06.2026")).toBeTruthy();
    expect(screen.getByText("Recruiting")).toBeTruthy();

    // Onboarding progress
    expect(screen.getByText("Dokumente")).toBeTruthy();
    expect(screen.getByText("75%")).toBeTruthy();
  });

  it("links the primary action to the employees page", async () => {
    renderDashboard();
    await screen.findByRole("heading", { name: "Dashboard" });

    const link = screen.getByRole("link", { name: "Mitarbeitende anzeigen" });
    expect(link.getAttribute("href")).toBe("/users");
  });
});
