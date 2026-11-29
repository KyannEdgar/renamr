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
    expect(result.current.progress).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("uploads single and batch files while clearing progress and invoking callback", async () => {
    const onUploadComplete = vi.fn();

    globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (typeof url === "string" && url.includes("/upload-url")) {
        return {
          ok: true,
          status: 201,
          json: async () => ({
            imageId: "img-1",
            uploadUrl: "https://bucket.s3.amazonaws.com",
            fields: { key: "user/img-1.jpg" },
          }),
        };
      }
      return { ok: true, status: 204 };
    }) as unknown as typeof fetch;

    const { result } = renderHook(() => useUpload("token-123", onUploadComplete));

    const files = [
      new File(["one"], "one.jpg", { type: "image/jpeg" }),
      new File(["two"], "two.jpg", { type: "image/jpeg" }),
    ];

    await act(async () => {
      await result.current.uploadFiles(files);
    });

    expect(result.current.uploading).toBe(false);
    expect(result.current.progress).toBeNull();
    expect(result.current.error).toBeNull();
    expect(onUploadComplete).toHaveBeenCalledTimes(1);
    expect(globalThis.fetch).toHaveBeenCalledTimes(4);
  });

  it("handles upload failure and clearError reset", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    }) as unknown as typeof fetch;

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
