import { useCallback, useState } from "react";
import { uploadImage } from "../services/images";

export interface UseUploadResult {
  uploadFiles: (files: FileList | File[] | null) => Promise<void>;
  uploading: boolean;
  error: string | null;
  clearError: () => void;
}

export function useUpload(
  token: string | undefined,
  onUploadComplete?: () => Promise<void> | void
): UseUploadResult {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const uploadFiles = useCallback(
    async (files: FileList | File[] | null) => {
      if (!token) {
        setError("You must be logged in to upload images.");
        return;
      }
      if (!files || files.length === 0) {
        return;
      }

      setError(null);
      setUploading(true);

      try {
        const fileArray = Array.from(files);
        for (const file of fileArray) {
          await uploadImage(token, file);
        }
        if (onUploadComplete) {
          await onUploadComplete();
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.message === "UNAUTHORIZED") {
          setError("Session expired. Please sign in again.");
        } else {
          setError(err instanceof Error ? err.message : "Upload failed");
        }
      } finally {
        setUploading(false);
      }
    },
    [token, onUploadComplete]
  );

  return { uploadFiles, uploading, error, clearError };
}
