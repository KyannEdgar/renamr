import { useCallback, useEffect, useRef, useState } from "react";
import type { ImageItem } from "../types";
import { ImageStatus } from "../types";
import { listImages, deleteImage } from "../services/images";

export interface UseImagesResult {
  images: ImageItem[];
  isLoading: boolean;
  error: string | null;
  fetchImages: () => Promise<void>;
  deleteImage: (imageId: string) => Promise<void>;
}

export function useImages(token: string | undefined, pollIntervalMs = 2500): UseImagesResult {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(token));
  const [error, setError] = useState<string | null>(null);

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const fetchImages = useCallback(async () => {
    const currentToken = tokenRef.current;
    if (!currentToken) {
      setImages([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await listImages(currentToken);
      setImages(data);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "UNAUTHORIZED") {
        setError("Session expired. Please sign in again.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to load images");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch when token is initially provided or changes
  useEffect(() => {
    if (token) {
      setIsLoading(true);
      void fetchImages();
    } else {
      setImages([]);
      setIsLoading(false);
    }
  }, [token, fetchImages]);

  // Polling: Active only when an image is in PENDING or PROCESSING status
  const hasActiveJobs = images.some(
    (img) => img.status === ImageStatus.PENDING || img.status === ImageStatus.PROCESSING
  );

  useEffect(() => {
    if (!token || !hasActiveJobs) return;

    const timer = window.setInterval(() => {
      void fetchImages();
    }, pollIntervalMs);

    return () => window.clearInterval(timer);
  }, [token, hasActiveJobs, pollIntervalMs, fetchImages]);

  const deleteImageItem = useCallback(
    async (imageId: string) => {
      const currentToken = tokenRef.current;
      if (!currentToken) return;
      try {
        await deleteImage(currentToken, imageId);
        // Optimistically remove from state
        setImages((prev) => prev.filter((img) => img.imageId !== imageId));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete image");
        throw err;
      }
    },
    []
  );

  return { images, isLoading, error, fetchImages, deleteImage: deleteImageItem };
}
