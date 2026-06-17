import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { dashboardData } from "../data/dashboard";
import { useDashboard } from "./useDashboard";

vi.mock("../api/dashboard", () => ({
  fetchDashboard: vi.fn(),
}));

import { fetchDashboard } from "../api/dashboard";

describe("useDashboard", () => {
  beforeEach(() => {
    vi.mocked(fetchDashboard).mockResolvedValue(dashboardData);
  });

  it("starts loading with no data", () => {
    const { result } = renderHook(() => useDashboard());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.dashboard).toBeNull();
  });

  it("loads the dashboard and clears loading", async () => {
    const { result } = renderHook(() => useDashboard());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.dashboard).toEqual(dashboardData);
    expect(result.current.error).toBeNull();
    expect(fetchDashboard).toHaveBeenCalledTimes(1);
  });

  it("surfaces errors from the API", async () => {
    vi.mocked(fetchDashboard).mockRejectedValue(new Error("down"));
    const { result } = renderHook(() => useDashboard());

    await waitFor(() => expect(result.current.error).toEqual(new Error("down")));
    expect(result.current.dashboard).toBeNull();
  });
});
