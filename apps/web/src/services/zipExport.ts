import JSZip from "jszip";
import type { ImageItem } from "../types";
import { sanitizeDownloadFilename, sanitizeUrl } from "../utils/sanitize";

export type BatchRenameTemplate = "default" | "numbered" | "dated";

export interface ZipExportProgress {
  completed: number;
  total: number;
  skipped: number;
}

export interface ZipExportResult {
  exportedCount: number;
  skippedCount: number;
  archiveName: string;
}

/**
 * Formats a clean filename according to the selected export template while preserving extension.
 */
export function applyExportTemplate(
  item: ImageItem,
  index: number,
  template: BatchRenameTemplate
): string {
  const baseName = sanitizeDownloadFilename(
    item.generatedFilename ?? item.originalFilename
  );

  if (template === "default") {
    return baseName;
  }

  const lastDot = baseName.lastIndexOf(".");
  const stem = lastDot > 0 ? baseName.slice(0, lastDot) : baseName;
  const ext = lastDot > 0 ? baseName.slice(lastDot) : "";

  if (template === "numbered") {
    const padded = String(index + 1).padStart(3, "0");
    return `${padded}-${stem}${ext}`;
  }

  const dateStr = (item.createdAt || new Date().toISOString()).slice(0, 10);
  return `${dateStr}-${stem}${ext}`;
}

/**
 * Ensures no two files in a ZIP archive collide on identical names.
 */
export function deduplicateArchiveFilename(
  candidate: string,
  usedNames: Set<string>
): string {
  const lower = candidate.toLowerCase();
  if (!usedNames.has(lower)) {
    usedNames.add(lower);
    return candidate;
  }

  const lastDot = candidate.lastIndexOf(".");
  const stem = lastDot > 0 ? candidate.slice(0, lastDot) : candidate;
  const ext = lastDot > 0 ? candidate.slice(lastDot) : "";

  let counter = 2;
  while (usedNames.has(`${stem}-${counter}${ext}`.toLowerCase())) {
    counter += 1;
  }

  const uniqueName = `${stem}-${counter}${ext}`;
  usedNames.add(uniqueName.toLowerCase());
  return uniqueName;
}

/**
 * Packages selected images into a single client-side ZIP download.
 */
export async function exportImagesAsZip(
  items: ImageItem[],
  options: {
    template?: BatchRenameTemplate;
    onProgress?: (progress: ZipExportProgress) => void;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<ZipExportResult> {
  const { template = "default", onProgress, fetchImpl = fetch } = options;

  const downloadable = items.filter((item) => {
    const url = sanitizeUrl(item.downloadUrl) || sanitizeUrl(item.previewUrl);
    return Boolean(url);
  });

  if (downloadable.length === 0) {
    throw new Error("None of the selected photos are ready for download yet.");
  }

  const zip = new JSZip();
  const usedNames = new Set<string>();
  let completed = 0;
  let skipped = 0;
  let exportedCount = 0;

  const entries = downloadable.map((item, idx) => {
    const targetName = deduplicateArchiveFilename(
      applyExportTemplate(item, idx, template),
      usedNames
    );
    const url = sanitizeUrl(item.downloadUrl) || sanitizeUrl(item.previewUrl)!;
    return { targetName, url };
  });

  const concurrency = Math.min(5, entries.length);
  let cursor = 0;

  const workers = Array.from({ length: concurrency }, async () => {
    while (cursor < entries.length) {
      const entry = entries[cursor++]!;
      try {
        const res = await fetchImpl(entry.url, { mode: "cors" });
        if (!res.ok) {
          skipped += 1;
        } else {
          const blob = await res.blob();
          zip.file(entry.targetName, blob);
          exportedCount += 1;
        }
      } catch {
        skipped += 1;
      } finally {
        completed += 1;
        onProgress?.({
          completed,
          total: entries.length,
          skipped,
        });
      }
    }
  });

  await Promise.all(workers);

  if (exportedCount === 0) {
    throw new Error(
      "Could not fetch image files for ZIP export. Please refresh your gallery to renew links."
    );
  }

  const archiveBlob = await zip.generateAsync({ type: "blob" });
  const archiveName = `renamr-photos-${new Date().toISOString().slice(0, 10)}.zip`;

  const objectUrl = URL.createObjectURL(archiveBlob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = archiveName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

  return {
    exportedCount,
    skippedCount: skipped,
    archiveName,
  };
}
