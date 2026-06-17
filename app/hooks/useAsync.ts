import { useCallback, useEffect, useState } from "react";

export type AsyncState<T> = {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
};

/**
 * Generic data-fetching primitive shared by the mocked data hooks.
 *
 * Owns the loading / error / data state machine and exposes a stable `refetch`.
 * `asyncFn` is expected to be referentially stable (wrap it in `useCallback` at
 * the call site) — it is part of the effect dependencies and drives re-fetching.
 *
 * A per-run guard prevents state updates from a stale request after the
 * component unmounts or a newer request supersedes it.
 */
export function useAsync<T>(asyncFn: () => Promise<T>): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  // Bumped on every load() so we can ignore results from superseded requests.
  const [requestId, setRequestId] = useState(0);

  const refetch = useCallback(() => setRequestId((id) => id + 1), []);

  useEffect(() => {
    let active = true;

    setIsLoading(true);
    setError(null);

    asyncFn()
      .then((result) => {
        if (!active) return;
        setData(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause : new Error("Unknown error", { cause }),
        );
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
    // `requestId` re-triggers the effect on refetch; `asyncFn` must be stable.
  }, [asyncFn, requestId]);

  return { data, isLoading, error, refetch };
}
