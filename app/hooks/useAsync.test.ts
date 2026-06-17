import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useAsync } from "./useAsync";

describe("useAsync", () => {
  it("starts in the loading state and resolves with data", async () => {
    const fn = vi.fn().mockResolvedValue("hello");
    const { result } = renderHook(() => useAsync(fn));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toBe("hello");
    expect(result.current.error).toBeNull();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("captures errors and stops loading", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useAsync(fn));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.error).toEqual(new Error("boom"));
    expect(result.current.data).toBeNull();
  });

  it("wraps non-Error rejections in an Error", async () => {
    const fn = vi.fn().mockRejectedValue("string failure");
    const { result } = renderHook(() => useAsync(fn));

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
  });

  it("re-runs the async function on refetch", async () => {
    const fn = vi.fn().mockResolvedValue("v");
    const { result } = renderHook(() => useAsync(fn));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fn).toHaveBeenCalledTimes(1);

    act(() => result.current.refetch());

    await waitFor(() => expect(fn).toHaveBeenCalledTimes(2));
  });
});
