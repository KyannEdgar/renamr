import { describe, expect, it, vi } from "vitest";
import {
  applyExportTemplate,
  deduplicateArchiveFilename,
  exportImagesAsZip,
} from "./zipExport";
import { ImageStatus, type ImageItem } from "../types";

const makeItem = (overrides: Partial<ImageItem> = {}): ImageItem => ({
  userId: "user-1",
  imageId: "img-1",
  status: ImageStatus.COMPLETED,
  originalFilename: "IMG_0001.JPG",
  generatedFilename: "golden-retriever-park.jpg",
  downloadUrl: "https://cdn.example.com/golden-retriever-park.jpg",
  createdAt: "2026-11-28T10:00:00.000Z",
  updatedAt: "2026-11-28T10:01:00.000Z",
  ...overrides,
});

describe("zipExport service", () => {
  it("applies default, numbered, and dated filename templates safely", () => {
    const item = makeItem();

    expect(applyExportTemplate(item, 0, "default")).toBe("golden-retriever-park.jpg");
    expect(applyExportTemplate(item, 4, "numbered")).toBe("005-golden-retriever-park.jpg");
    expect(applyExportTemplate(item, 0, "dated")).toBe("2026-11-28-golden-retriever-park.jpg");
  });

  it("deduplicates colliding archive filenames case-insensitively", () => {
    const used = new Set<string>();

    expect(deduplicateArchiveFilename("sunset.jpg", used)).toBe("sunset.jpg");
    expect(deduplicateArchiveFilename("sunset.jpg", used)).toBe("sunset-2.jpg");
    expect(deduplicateArchiveFilename("Sunset.jpg", used)).toBe("Sunset-3.jpg");
  });

  it("packages downloadable photos into a ZIP blob, reports progress, and skips failed items", async () => {
    const createObjectUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:mock-zip-url");
    const revokeObjectUrlSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        blob: async () => new Blob(["jpeg-bytes"], { type: "image/jpeg" }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

    const onProgress = vi.fn();

    const result = await exportImagesAsZip(
      [
        makeItem({ imageId: "img-1", generatedFilename: "dog-park.jpg" }),
        makeItem({
          imageId: "img-2",
          generatedFilename: "broken-link.jpg",
          downloadUrl: "https://cdn.example.com/missing.jpg",
        }),
      ],
      {
        template: "numbered",
        onProgress,
        fetchImpl: fetchMock as unknown as typeof fetch,
      }
    );

    expect(result.exportedCount).toBe(1);
    expect(result.skippedCount).toBe(1);
    expect(result.archiveName).toMatch(/^renamr-photos-\d{4}-\d{2}-\d{2}\.zip$/);
    expect(onProgress).toHaveBeenCalledTimes(2);
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });

  it("throws descriptive error when zero items have valid download URLs", async () => {
    await expect(
      exportImagesAsZip([makeItem({ downloadUrl: undefined, previewUrl: undefined })])
    ).rejects.toThrow("None of the selected photos are ready for download yet.");
  });
});
