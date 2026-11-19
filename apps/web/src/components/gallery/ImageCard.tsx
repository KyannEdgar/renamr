import { useState } from "react";
import type { ImageItem } from "../../types";
import { sanitizeDownloadFilename, sanitizeUrl } from "../../utils/sanitize";
import { formatConfidence } from "../../utils/formatters";
import { Skeleton } from "../common/Skeleton";
import { StatusBadge } from "./StatusBadge";

export interface ImageCardProps {
  item: ImageItem;
  onRefresh?: () => void;
  onDelete?: (imageId: string) => Promise<void>;
}

export function ImageCard({ item, onRefresh, onDelete }: ImageCardProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const safePreviewUrl = sanitizeUrl(item.previewUrl);
  const safeDownloadUrl = sanitizeUrl(item.downloadUrl);
  const displayName = item.generatedFilename ?? item.originalFilename;
  const downloadFilename = sanitizeDownloadFilename(displayName);

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;
    const confirmed = window.confirm(`Are you sure you want to delete "${displayName}"?`);
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await onDelete(item.imageId);
    } catch (err: unknown) {
      setIsDeleting(false);
      const msg = err instanceof Error ? err.message : "Failed to delete image";
      console.error("Delete failed:", err);
      alert(`Delete failed: ${msg}`);
    }
  };

  return (
    <article className="card" key={item.imageId}>
      <div className="thumb">
        {safePreviewUrl && !imageError ? (
          <>
            {!imageLoaded && <Skeleton height="100%" borderRadius="0" />}
            <img
              src={safePreviewUrl}
              alt={displayName}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageLoaded(false);
                setImageError(true);
              }}
            />
          </>
        ) : (
          <div className="thumb-fallback" aria-label="Image thumbnail status">
            {item.status === "FAILED" ? (
              <span className="status-label failed">Processing Failed</span>
            ) : item.status === "PENDING" || item.status === "PROCESSING" ? (
              <span className="status-label pending">Analyzing...</span>
            ) : imageError ? (
              <div className="status-expired">
                <span>Preview Expired</span>
                {onRefresh && (
                  <button
                    type="button"
                    className="btn-retry"
                    onClick={onRefresh}
                    aria-label="Refresh expired preview image"
                  >
                    Refresh
                  </button>
                )}
              </div>
            ) : (
              <span className="status-label">No Preview</span>
            )}
          </div>
        )}
      </div>

      <div className="card-body">
        <div className="card-top">
          <div>
            <div className="filename">{displayName}</div>
            {item.generatedFilename && (
              <div className="orig-name">from {item.originalFilename}</div>
            )}
          </div>
          <StatusBadge status={item.status} />
        </div>

        {item.errorReason && <div className="orig-name">{item.errorReason}</div>}

        {item.labels && item.labels.length > 0 && (
          <div className="tags">
            {item.labels.slice(0, 4).map((label) => (
              <span className="tag" key={label.name}>
                {label.name} {formatConfidence(label.confidence)}
              </span>
            ))}
          </div>
        )}

        {(safeDownloadUrl || onDelete) && (
          <div className="card-footer" style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            {safeDownloadUrl && item.status === "COMPLETED" && (
              <a
                href={safeDownloadUrl}
                download={downloadFilename}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                aria-label={`Download image ${downloadFilename}`}
              >
                Download
              </a>
            )}
            {onDelete && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={isDeleting}
                aria-label={`Delete image ${displayName}`}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
