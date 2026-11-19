import type { ImageRecord } from "../../src/domain/models";

export const MOCK_PENDING_ITEM: ImageRecord = {
  userId: "user-123",
  imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
  status: "PENDING",
  originalFilename: "golden_retriever.jpg",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

export const MOCK_PROCESSING_ITEM: ImageRecord = {
  userId: "user-123",
  imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
  status: "PROCESSING",
  originalFilename: "golden_retriever.jpg",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:02.000Z",
};

export const MOCK_COMPLETED_ITEM: ImageRecord = {
  userId: "user-123",
  imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
  status: "COMPLETED",
  originalFilename: "golden_retriever.jpg",
  generatedFilename: "golden-retriever-park.jpg",
  outputKey: "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
  labels: [
    { name: "Golden Retriever", confidence: 95.25 },
    { name: "Park", confidence: 91.1 },
  ],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:05.000Z",
};

export const MOCK_FAILED_ITEM: ImageRecord = {
  userId: "user-123",
  imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
  status: "FAILED",
  originalFilename: "corrupt.jpg",
  errorReason: "Unsupported or invalid image binary (JPEG/PNG required)",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:03.000Z",
};
