import { useState } from "react";
import { Copy, Check, Maximize2, Download, Trash2, RefreshCw } from "lucide-react";
import type { ImageItem } from "../../types";
import { sanitizeDownloadFilename, sanitizeUrl } from "../../utils/sanitize";
import { formatConfidence } from "../../utils/formatters";
import { Skeleton } from "../common/Skeleton";
import { StatusBadge } from "./StatusBadge";
import { DeleteConfirmModal } from "./DeleteConfirmModal";
import { ImagePreviewModal } from "./ImagePreviewModal";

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
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const safePreviewUrl = sanitizeUrl(item.previewUrl);
  const safeDownloadUrl = sanitizeUrl(item.downloadUrl);
  const displayName = item.generatedFilename ?? item.originalFilename;
  const downloadFilename = sanitizeDownloadFilename(displayName);

  const handleCopyFilename = async (e: React.MouseEvent) => {
    e.stopPropagation();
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
      <article
        className="card relative rounded-2xl backdrop-blur-2xl bg-white/70 dark:bg-black/45 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] hover:border-black/20 dark:hover:border-white/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_12px_40px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col group"
        key={item.imageId}
      >
        {/* Thumbnail Viewport */}
        <div
          className="thumb aspect-[16/10] relative bg-black/5 dark:bg-black/40 overflow-hidden cursor-pointer"
          onClick={() => setShowPreviewModal(true)}
          role="button"
          tabIndex={0}
          aria-label={`Inspect ${displayName}`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setShowPreviewModal(true);
            }
          }}
        >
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
                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Hover Zoom Prompt Overlay */}
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 text-white text-xs font-semibold select-none"
                aria-hidden="true"
              >
                <Maximize2 className="w-4 h-4 text-primary-neon" />
                <span>Inspect Asset</span>
              </div>
            </>
          ) : (
            <div
              className="thumb-fallback w-full h-full flex flex-col items-center justify-center p-4 text-center select-none"
              aria-label="Image thumbnail status"
            >
              {item.status === "FAILED" ? (
                <span className="status-label failed text-xs font-medium text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/20">
                  Processing Failed
                </span>
              ) : item.status === "PENDING" || item.status === "PROCESSING" ? (
                <div className="flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-amber-400 animate-spin" />
                  <span className="status-label pending text-xs font-medium text-amber-400">
                    Analyzing...
                  </span>
                </div>
              ) : imageError ? (
                <div className="status-expired flex flex-col items-center gap-2">
                  <span className="text-xs text-muted font-medium">Preview Expired</span>
                  {onRefresh && (
                    <button
                      type="button"
                      className="btn-retry px-2.5 py-1 rounded-lg text-xs font-medium border border-black/10 dark:border-white/10 text-muted hover:text-text cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRefresh();
                      }}
                      aria-label="Refresh expired preview image"
                    >
                      Refresh
                    </button>
                  )}
                </div>
              ) : (
                <span className="status-label text-xs text-muted">No Preview</span>
              )}
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="card-body p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Filename & Status Badge */}
            <div className="card-top flex items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="filename font-semibold text-sm text-text break-all cursor-pointer hover:text-primary-neon transition-colors"
                    onClick={() => setShowPreviewModal(true)}
                  >
                    {displayName}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyFilename}
                    aria-label="Copy filename"
                    title="Copy filename to clipboard"
                    className="p-1 rounded text-muted hover:text-text transition-colors cursor-pointer inline-flex items-center"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {item.generatedFilename && (
                  <div className="orig-name text-xs text-muted mt-0.5 break-all">
                    from {item.originalFilename}
                  </div>
                )}
              </div>

              <StatusBadge status={item.status} />
            </div>

            {/* Error Reason */}
            {item.errorReason && (
              <div className="orig-name text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-2 mb-3">
                {item.errorReason}
              </div>
            )}

            {/* Detected Labels Chips */}
            {item.labels && item.labels.length > 0 && (
              <div className="tags flex flex-wrap gap-1.5 mt-3 mb-4">
                {item.labels.slice(0, 4).map((label) => (
                  <span
                    className="tag inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/[0.04] dark:bg-white/[0.04] border border-black/5 dark:border-white/10 text-muted"
                    key={label.name}
                  >
                    {label.name} {formatConfidence(label.confidence)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Card Footer Actions */}
          {(safeDownloadUrl || onDelete) && (
            <div className="card-footer pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-end gap-2 mt-auto">
              {safeDownloadUrl && item.status === "COMPLETED" && (
                <a
                  href={safeDownloadUrl}
                  download={downloadFilename}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary px-3 py-1.5 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white text-xs font-semibold shadow-[0_0_15px_rgba(153,0,17,0.35)] hover:shadow-[0_0_20px_rgba(230,0,26,0.5)] hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-1.5"
                  aria-label={`Download image ${downloadFilename}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              )}

              {onDelete && (
                <button
                  type="button"
                  className="btn btn-danger px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
                  onClick={() => setShowDeleteModal(true)}
                  disabled={isDeleting}
                  aria-label={`Delete image ${displayName}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeleting ? "Deleting..." : "Delete"}</span>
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

      {/* Inspection Lightbox Modal */}
      <ImagePreviewModal
        item={item}
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        onDelete={onDelete}
      />
    </>
  );
}
