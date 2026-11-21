import React, { useEffect, useState } from "react";
import {
  X,
  Download,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Clock,
  HardDrive,
  ShieldCheck,
  Maximize2,
  AlertCircle,
  FileText,
} from "lucide-react";
import type { ImageItem } from "../../types";
import { sanitizeDownloadFilename, sanitizeUrl } from "../../utils/sanitize";
import { formatConfidence, formatDate } from "../../utils/formatters";
import { StatusBadge } from "./StatusBadge";

export interface ImagePreviewModalProps {
  item: ImageItem | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (imageId: string) => Promise<void>;
}

export function ImagePreviewModal({
  item,
  isOpen,
  onClose,
  onDelete,
}: ImagePreviewModalProps) {
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keyboard accessibility: Escape closes lightbox
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const safePreviewUrl = sanitizeUrl(item.previewUrl);
  const safeDownloadUrl = sanitizeUrl(item.downloadUrl);
  const displayName = item.generatedFilename ?? item.originalFilename;
  const downloadFilename = sanitizeDownloadFilename(displayName);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayName);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;
    try {
      setIsDeleting(true);
      await onDelete(item.imageId);
      onClose();
    } catch (err: unknown) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 backdrop-blur-md bg-black/75"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] backdrop-blur-2xl bg-white/95 dark:bg-[#0c0c10]/95 border border-black/10 dark:border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] rounded-3xl overflow-hidden flex flex-col md:flex-row relative">
        {/* Close Button Top Right */}
        <button
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-text transition-colors duration-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Full-Resolution Image Preview Canvas */}
        <div className="flex-1 md:w-3/5 bg-black/5 dark:bg-black/40 flex items-center justify-center p-6 relative overflow-hidden min-h-[260px] md:min-h-[460px]">
          {safePreviewUrl ? (
            <img
              src={safePreviewUrl}
              alt={displayName}
              className="max-h-[70vh] max-w-full object-contain rounded-xl shadow-lg transition-transform duration-300"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 text-center p-8">
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
                <FileText className="w-7 h-7 text-muted" />
              </div>
              <span className="text-sm font-medium text-muted">
                {item.status === "FAILED"
                  ? "Processing Failed"
                  : item.status === "PROCESSING"
                    ? "Analyzing Image..."
                    : "Preview Unavailable"}
              </span>
            </div>
          )}
        </div>

        {/* Right: Inspection Sidebar */}
        <div className="md:w-2/5 p-6 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-[85vh] border-t md:border-t-0 md:border-l border-black/10 dark:border-white/10">
          <div>
            {/* Status and Badge Header */}
            <div className="flex items-center justify-between gap-3 mb-3 pr-8">
              <StatusBadge status={item.status} />
              <span className="text-[11px] text-muted font-mono">
                ID: {item.imageId.slice(0, 8)}
              </span>
            </div>

            {/* Generated Filename */}
            <div className="mb-4">
              <div className="flex items-start justify-between gap-2">
                <h3
                  id="lightbox-title"
                  className="font-display tracking-display text-lg font-bold text-text break-all leading-snug"
                >
                  {displayName}
                </h3>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy filename"
                  title="Copy filename"
                  className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {item.generatedFilename && (
                <p className="text-xs text-muted mt-1 break-all">
                  Original:{" "}
                  <span className="line-through opacity-80">
                    {item.originalFilename}
                  </span>
                </p>
              )}
            </div>

            {/* Error Message if Failed */}
            {item.errorReason && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs mb-4 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{item.errorReason}</span>
              </div>
            )}

            {/* Rekognition Detected Tags with Visual Progress Bars */}
            <div className="mb-6">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-primary-neon" />
                <span>
                  Detected Labels ({item.labels?.length ?? 0})
                </span>
              </div>

              {item.labels && item.labels.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {item.labels.map((label) => (
                    <div
                      key={label.name}
                      className="p-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/5"
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-text">{label.name}</span>
                        <span className="text-[11px] font-mono text-primary-neon font-semibold">
                          {formatConfidence(label.confidence)}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-primary-neon rounded-full"
                          style={{
                            width: `${Math.min(Math.max(label.confidence, 5), 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted italic">
                  No visual labels indexed yet.
                </p>
              )}
            </div>

            {/* Technical Metadata */}
            <div className="space-y-2 text-xs text-muted mb-6 pt-3 border-t border-black/5 dark:border-white/5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Created
                </span>
                <span className="font-mono">{formatDate(item.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5" /> Ingest Engine
                </span>
                <span className="text-text font-medium">Direct S3 Multipart</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-3 border-t border-black/10 dark:border-white/10">
            {safeDownloadUrl && item.status === "COMPLETED" && (
              <a
                href={safeDownloadUrl}
                download={downloadFilename}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
                aria-label={`Download image ${downloadFilename}`}
              >
                <Download className="w-4 h-4" />
                <span>Download Asset</span>
              </a>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="w-full py-2 rounded-xl border border-red-500/20 hover:bg-red-500/10 text-red-500 text-xs font-medium transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? "Deleting..." : "Delete Image"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
