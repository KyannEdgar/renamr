import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { ImageItem } from "../../types";
import { sanitizeDownloadFilename, sanitizeUrl } from "../../utils/sanitize";
import { formatConfidence } from "../../utils/formatters";
import { Skeleton } from "../common/Skeleton";
import { StatusBadge } from "./StatusBadge";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

export interface ImageCardProps {
  item: ImageItem;
  onRefresh?: () => void;
  onDelete?: (imageId: string) => Promise<void>;
}

export function ImageCard({ item, onRefresh, onDelete }: ImageCardProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const safePreviewUrl = sanitizeUrl(item.previewUrl);
  const safeDownloadUrl = sanitizeUrl(item.downloadUrl);
  const displayName = item.generatedFilename ?? item.originalFilename;
  const downloadFilename = sanitizeDownloadFilename(displayName);

  const handleCopyFilename = async () => {
    try {
      await navigator.clipboard.writeText(displayName);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDeleteConfirm = async () => {
    if (!onDelete || isDeleting) return;

    try {
      setIsDeleting(true);
      await onDelete(item.imageId);
      setShowDeleteModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete image";
      console.error("Delete failed:", err);
      alert(`Delete failed: ${msg}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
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
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  flexWrap: "wrap",
                }}
              >
                <span className="filename" style={{ wordBreak: "break-all" }}>
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleCopyFilename}
                  aria-label="Copy filename"
                  title="Copy filename to clipboard"
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    padding: "2px 4px",
                    color: copied ? "var(--color-status-success-text)" : "var(--color-text-muted)",
                    display: "inline-flex",
                    alignItems: "center",
                    transition: "var(--transition-fast)",
                  }}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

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
            <div
              className="card-footer"
              style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}
            >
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
                  onClick={() => setShowDeleteModal(true)}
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

      {/* Accessible Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        filename={displayName}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setShowDeleteModal(false)}
      />
    </>
  );
}
