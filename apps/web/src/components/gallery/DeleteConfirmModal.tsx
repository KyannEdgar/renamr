import React, { useEffect, useRef } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

export interface DeleteConfirmModalProps {
  isOpen: boolean;
  filename: string;
  isDeleting?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export function DeleteConfirmModal({
  isOpen,
  filename,
  isDeleting = false,
  onConfirm,
  onClose,
}: DeleteConfirmModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  // Focus trap / escape key handler
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Auto-focus the cancel button for safety
    cancelBtnRef.current?.focus();

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 backdrop-blur-md bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-sm backdrop-blur-2xl bg-white/90 dark:bg-[#0c0c10]/95 border border-black/10 dark:border-white/10 shadow-[0_16px_48px_0_rgba(0,0,0,0.6)] rounded-3xl p-7 relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <h2
              id="delete-dialog-title"
              className="font-display tracking-display text-xl font-bold text-text m-0"
            >
              Delete Image?
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={isDeleting}
            className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Description */}
        <p id="delete-dialog-desc" className="text-sm text-muted leading-relaxed mb-6">
          Are you sure you want to permanently delete{" "}
          <strong className="text-text font-semibold break-all">{filename}</strong>?
          This action will purge the asset from AWS S3 and DynamoDB and cannot be undone.
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-text font-medium text-sm transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? "Deleting..." : "Delete Image"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
