import { useCallback } from "react";

import { useAsync } from "../../hooks/useAsync";
import { fetchDashboard } from "../api/dashboard";
import type { DashboardData } from "../types/dashboard";

type UseDashboardResult = {
  dashboard: DashboardData | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
};

/**
 * Loads the dashboard data from the mock API and exposes loading / error state
 * plus a `refetch` trigger. Thin adapter over the shared {@link useAsync}.
 */
export function useDashboard(): UseDashboardResult {
  const load = useCallback(() => fetchDashboard(), []);
  const { data, isLoading, error, refetch } = useAsync(load);

  return { dashboard: data, isLoading, error, refetch };
}
