import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useImages } from "./useImages";
import type { ImageItem } from "../types";
import { ImageStatus } from "../types";

describe("useImages hook", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("fetches images when token is provided", async () => {
    const mockItems: ImageItem[] = [
      {
        userId: "user-1",
        imageId: "img-1",
        status: ImageStatus.COMPLETED,
        originalFilename: "photo.jpg",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ items: mockItems }),
    });

    const { result } = renderHook(() => useImages("token-123"));

    await waitFor(() => {
      expect(result.current.images).toEqual(mockItems);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });

  it("clears images when token is undefined", async () => {
    const { result } = renderHook(() => useImages(undefined));
    expect(result.current.images).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it("sets error message when fetch fails with UNAUTHORIZED", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    });

    const { result } = renderHook(() => useImages("expired-token"));

    await waitFor(() => {
      expect(result.current.error).toBe("Session expired. Please sign in again.");
    });
  });

  it("polls while active jobs exist", async () => {
    vi.useFakeTimers();

    const pendingItem: ImageItem = {
      userId: "user-1",
      imageId: "img-pending",
      status: ImageStatus.PROCESSING,
      originalFilename: "processing.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ items: [pendingItem] }),
    });
    globalThis.fetch = mockFetch;

    renderHook(() => useImages("token-poll", 1000));

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(1000);
      await Promise.resolve();
    });

    expect(mockFetch).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });
});
