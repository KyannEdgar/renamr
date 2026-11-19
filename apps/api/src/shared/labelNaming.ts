import type { Label } from "@aws-sdk/client-rekognition";
import type { SupportedExtension } from "@image-renamer/shared";

export interface FilteredLabel {
  name: string;
  confidence: number;
}

export interface NamingResult {
  filename: string;
  labels: FilteredLabel[];
}

const DEFAULT_MIN_CONFIDENCE = 80;
const DEFAULT_MAX_LABELS = 3;
const MAX_BASENAME_LENGTH = 80;

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildFilenameFromLabels(
  rawLabels: Label[],
  extension: SupportedExtension,
  options?: { minConfidence?: number; maxLabels?: number }
): NamingResult {
  const minConfidence = options?.minConfidence ?? DEFAULT_MIN_CONFIDENCE;
  const maxLabels = options?.maxLabels ?? DEFAULT_MAX_LABELS;

  const qualified = rawLabels.filter(
    (label): label is Label & { Name: string; Confidence: number } =>
      typeof label.Name === "string" &&
      label.Name.trim().length > 0 &&
      typeof label.Confidence === "number" &&
      label.Confidence >= minConfidence
  );

  // Collect every label referenced as a parent by another qualifying label
  const parentNames = new Set<string>();
  for (const label of qualified) {
    for (const parent of label.Parents ?? []) {
      if (parent.Name) {
        parentNames.add(parent.Name.toLowerCase());
      }
    }
  }

  const leafCandidates = qualified.filter(
    (label) => !parentNames.has(label.Name.toLowerCase())
  );
  const selectedPool = leafCandidates.length > 0 ? leafCandidates : qualified;

  const sorted = [...selectedPool].sort((a, b) => b.Confidence - a.Confidence);

  const labels: FilteredLabel[] = sorted.map((l) => ({
    name: l.Name,
    confidence: Math.round(l.Confidence * 100) / 100,
  }));

  const slugParts: string[] = [];
  const seenSlugs = new Set<string>();

  for (const item of labels) {
    if (slugParts.length >= maxLabels) break;
    const slug = slugify(item.name);
    if (slug && !seenSlugs.has(slug)) {
      seenSlugs.add(slug);
      slugParts.push(slug);
    }
  }

  const baseName =
    slugParts
      .join("-")
      .slice(0, MAX_BASENAME_LENGTH)
      .replace(/-+$/, "") || "unlabeled-image";

  return {
    filename: `${baseName}.${extension}`,
    labels,
  };
}
