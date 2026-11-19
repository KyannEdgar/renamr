import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useUpload } from "./useUpload";

describe("useUpload hook", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("sets error when attempting to upload without a token", async () => {
    const { result } = renderHook(() => useUpload(undefined));

    const testFile = new File(["bytes"], "test.png", { type: "image/png" });
    await act(async () => {
      await result.current.uploadFiles([testFile]);
    });

    expect(result.current.error).toBe("You must be logged in to upload images.");
  });

  it("does nothing when files list is empty", async () => {
    const { result } = renderHook(() => useUpload("token-123"));

    await act(async () => {
      await result.current.uploadFiles([]);
    });

    expect(result.current.uploading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("uploads files sequentially and invokes onUploadComplete callback", async () => {
    const onUploadComplete = vi.fn();

    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          imageId: "img-1",
          uploadUrl: "https://bucket.s3.amazonaws.com",
          fields: { key: "user/img-1.jpg" },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 204,
      });

    const { result } = renderHook(() => useUpload("token-123", onUploadComplete));

    const testFile = new File(["content"], "test.jpg", { type: "image/jpeg" });
    await act(async () => {
      await result.current.uploadFiles([testFile]);
    });

    expect(result.current.uploading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(onUploadComplete).toHaveBeenCalledTimes(1);
  });

  it("handles upload failure and clearError reset", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    });

    const { result } = renderHook(() => useUpload("token-123"));

    const testFile = new File(["content"], "test.jpg", { type: "image/jpeg" });
    await act(async () => {
      await result.current.uploadFiles([testFile]);
    });

    expect(result.current.error).toBe("Session expired. Please sign in again.");

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });
});
