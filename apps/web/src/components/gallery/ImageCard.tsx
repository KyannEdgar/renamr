import { useState } from "react";
import { Copy, Check, Maximize2, Download, Trash2, RefreshCw } from "lucide-react";
import type { ImageItem } from "../../types";
import { sanitizeDownloadFilename, sanitizeUrl } from "../../utils/sanitize";
import { formatConfidence } from "../../utils/formatters";
import { Skeleton } from "../common/Skeleton";
import { StatusBadge } from "./StatusBadge";
import { DeleteConfirmModal } from "./DeleteConfirmModal";
import { ImagePreviewModal } from "./ImagePreviewModal";
import type { ViewMode } from "./ControlBar";

export interface ImageCardProps {
  item: ImageItem;
  viewMode?: ViewMode;
  selected?: boolean;
  onToggleSelect?: (imageId: string, shiftKey: boolean) => void;
  onRefresh?: () => void;
  onDelete?: (imageId: string) => Promise<void>;
}

export function ImageCard({
  item,
  viewMode = "grid",
  selected = false,
  onToggleSelect,
  onRefresh,
  onDelete,
}: ImageCardProps) {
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
      const msg = err instanceof Error ? err.message : "Failed to delete photo";
      console.error("Delete failed:", err);
      alert(`Delete failed: ${msg}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSelect?.(item.imageId, e.shiftKey);
  };

  if (viewMode === "list") {
    return (
      <>
        <article
          className={`flex items-center gap-3 sm:gap-4 p-3 sm:px-4 rounded-2xl backdrop-blur-xl border transition-all ${
            selected
              ? "bg-primary/[0.06] dark:bg-primary/15 border-primary dark:border-primary-neon ring-1 ring-primary/30"
              : "bg-white/85 dark:bg-[#141112]/80 border-black/10 dark:border-white/12 hover:border-primary/35"
          }`}
        >
          {onToggleSelect && (
            <button
              type="button"
              role="checkbox"
              aria-checked={selected}
              aria-label={`Select ${displayName}`}
              onClick={handleSelectClick}
              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                selected
                  ? "bg-primary border-primary text-white"
                  : "border-black/25 dark:border-white/25 bg-white dark:bg-black/40"
              }`}
            >
              {selected && <Check className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Mini Thumbnail */}
          <div
            onClick={() => setShowPreviewModal(true)}
            className="w-14 h-10 rounded-lg overflow-hidden bg-black/5 dark:bg-black/45 shrink-0 cursor-pointer flex items-center justify-center"
          >
            {safePreviewUrl && !imageError ? (
              <img
                src={safePreviewUrl}
                alt={displayName}
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <span className="text-[10px] font-mono text-muted">
                {item.status === "PROCESSING" ? "..." : "IMG"}
              </span>
            )}
          </div>

          {/* Names */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                onClick={() => setShowPreviewModal(true)}
                className="font-mono text-xs sm:text-sm font-semibold text-text truncate cursor-pointer hover:text-primary"
              >
                {displayName}
              </span>
              <button
                type="button"
                onClick={handleCopyFilename}
                aria-label="Copy filename"
                className="p-1 rounded text-muted hover:text-text cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            {item.generatedFilename && (
              <div className="text-[11px] font-mono text-muted truncate">
                was {item.originalFilename}
              </div>
            )}
          </div>

          {/* Labels preview (desktop) */}
          <div className="hidden md:flex items-center gap-1 shrink-0">
            {item.labels?.slice(0, 2).map((lbl) => (
              <span
                key={lbl.name}
                className="px-2 py-0.5 rounded-full text-[11px] bg-black/[0.04] dark:bg-white/[0.06] text-muted"
              >
                {lbl.name}
              </span>
            ))}
          </div>

          <StatusBadge status={item.status} />

          <div className="flex items-center gap-1.5 shrink-0">
            {safeDownloadUrl && item.status === "COMPLETED" && (
              <a
                href={safeDownloadUrl}
                download={downloadFilename}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Download image ${downloadFilename}`}
                className="p-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                disabled={isDeleting}
                aria-label={`Delete image ${displayName}`}
                className="p-2 rounded-lg border border-red-500/25 text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </article>

        <DeleteConfirmModal
          isOpen={showDeleteModal}
          filename={displayName}
          isDeleting={isDeleting}
          onConfirm={handleDeleteConfirm}
          onClose={() => setShowDeleteModal(false)}
        />
        <ImagePreviewModal
          item={item}
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          onDelete={onDelete}
        />
      </>
    );
  }

  return (
    <>
      <article
        className={`card h-full relative rounded-2xl backdrop-blur-2xl border transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col group ${
          selected
            ? "bg-primary/[0.04] dark:bg-primary/[0.12] border-primary dark:border-primary-neon ring-2 ring-primary/30 shadow-[0_14px_36px_-10px_rgba(153,0,17,0.22)]"
            : "bg-white/85 dark:bg-[#141112]/80 border-black/10 dark:border-white/12 shadow-[0_10px_30px_-14px_rgba(26,24,24,0.1)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:border-primary/35 dark:hover:border-primary-neon/40"
        }`}
      >
        {/* Multi-Select Checkbox Overlay */}
        {onToggleSelect && (
          <button
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label={`Select ${displayName}`}
            onClick={handleSelectClick}
            className={`absolute top-3 left-3 z-20 w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer shadow-sm ${
              selected
                ? "bg-primary border-primary text-white scale-105"
                : "bg-white/90 dark:bg-black/70 border-black/20 dark:border-white/25 text-transparent hover:border-primary opacity-85 group-hover:opacity-100"
            }`}
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Thumbnail Viewport */}
        <div
          className="thumb aspect-[16/10] relative bg-black/[0.04] dark:bg-black/45 overflow-hidden cursor-pointer"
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

              <div
                className="absolute inset-0 bg-black/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 text-white text-xs font-semibold select-none"
                aria-hidden="true"
              >
                <Maximize2 className="w-4 h-4 text-primary-neon" />
                <span>Inspect Photo</span>
              </div>
            </>
          ) : (
            <div
              className="thumb-fallback w-full h-full flex flex-col items-center justify-center p-4 text-center select-none"
              aria-label="Image thumbnail status"
            >
              {item.status === "FAILED" ? (
                <span className="status-label failed text-xs font-medium text-red-500 dark:text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/20">
                  Processing Failed
                </span>
              ) : item.status === "PENDING" || item.status === "PROCESSING" ? (
                <div className="flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-amber-500 dark:text-amber-400 animate-spin" />
                  <span className="status-label pending text-xs font-medium text-amber-600 dark:text-amber-400">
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
            <div className="card-top flex items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="filename font-semibold text-sm text-text break-all cursor-pointer hover:text-primary dark:hover:text-primary-neon transition-colors"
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
                      <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {item.generatedFilename && (
                  <div className="orig-name text-xs text-muted mt-0.5 break-all">
                    was {item.originalFilename}
                  </div>
                )}
              </div>

              <StatusBadge status={item.status} />
            </div>

            {item.errorReason && (
              <div className="orig-name text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-2 mb-3">
                {item.errorReason}
              </div>
            )}

            {item.labels && item.labels.length > 0 && (
              <div className="tags flex flex-wrap gap-1.5 mt-3 mb-4">
                {item.labels.slice(0, 4).map((label) => (
                  <span
                    className="tag inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/[0.04] dark:bg-white/[0.05] border border-black/5 dark:border-white/10 text-muted"
                    key={label.name}
                  >
                    {label.name} {formatConfidence(label.confidence)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {(safeDownloadUrl || onDelete) && (
            <div className="card-footer pt-3 border-t border-black/8 dark:border-white/10 flex items-center justify-end gap-2 mt-auto">
              {safeDownloadUrl && item.status === "COMPLETED" && (
                <a
                  href={safeDownloadUrl}
                  download={downloadFilename}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#990011] to-[#E6001A] text-white text-xs font-semibold shadow-[0_4px_14px_rgba(153,0,17,0.28)] hover:shadow-[0_6px_18px_rgba(230,0,26,0.45)] hover:scale-[1.03] active:scale-[0.97] transition-all inline-flex items-center gap-1.5"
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

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        filename={displayName}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setShowDeleteModal(false)}
      />

      <ImagePreviewModal
        item={item}
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        onDelete={onDelete}
      />
    </>
  );
}
