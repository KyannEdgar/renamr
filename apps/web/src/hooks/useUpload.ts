import { useCallback, useState } from "react";
import { uploadImage } from "../services/images";

export interface UploadProgress {
  completed: number;
  total: number;
  currentFile?: string;
}

export interface UseUploadResult {
  uploadFiles: (files: FileList | File[] | null) => Promise<void>;
  uploading: boolean;
  progress: UploadProgress | null;
  error: string | null;
  clearError: () => void;
}

const UPLOAD_CONCURRENCY = 4;

export function useUpload(
  token: string | undefined,
  onUploadComplete?: () => Promise<void> | void
): UseUploadResult {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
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

      const fileArray = Array.from(files);
      setError(null);
      setUploading(true);
      setProgress({
        completed: 0,
        total: fileArray.length,
        currentFile: fileArray[0]?.name,
      });

      let completed = 0;
      let cursor = 0;
      let firstError: unknown = null;

      try {
        const workerCount = Math.min(UPLOAD_CONCURRENCY, fileArray.length);
        const workers = Array.from({ length: workerCount }, async () => {
          while (cursor < fileArray.length && !firstError) {
            const idx = cursor++;
            const file = fileArray[idx]!;
            setProgress({
              completed,
              total: fileArray.length,
              currentFile: file.name,
            });
            try {
              await uploadImage(token, file);
              completed += 1;
              setProgress({
                completed,
                total: fileArray.length,
                currentFile: file.name,
              });
            } catch (err) {
              if (!firstError) firstError = err;
            }
          }
        });

        await Promise.all(workers);

        if (firstError) {
          throw firstError;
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
        setProgress(null);
      }
    },
    [token, onUploadComplete]
  );

  return { uploadFiles, uploading, progress, error, clearError };
}
