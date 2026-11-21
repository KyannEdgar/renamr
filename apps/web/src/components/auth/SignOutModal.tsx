import React, { useEffect, useRef } from "react";
import { LogOut, X, ShieldAlert } from "lucide-react";

export interface SignOutModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function SignOutModal({ isOpen, onConfirm, onClose }: SignOutModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  // Focus trap / keyboard accessibility: Escape closes, focus cancel on mount
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Auto-focus cancel button for safe default
    cancelBtnRef.current?.focus();

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-dialog-title"
      aria-describedby="signout-dialog-desc"
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 backdrop-blur-md bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-sm backdrop-blur-2xl bg-white/85 dark:bg-[#0c0c10]/90 border border-black/10 dark:border-white/10 shadow-[0_16px_48px_0_rgba(0,0,0,0.6)] rounded-3xl p-7 relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5 text-amber-400" />
            </div>
            <h2
              id="signout-dialog-title"
              className="font-display tracking-display text-xl font-bold text-text"
            >
              Sign Out of Renamr<span className="text-primary-neon font-black">.</span>?
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message */}
        <p id="signout-dialog-desc" className="text-sm text-muted leading-relaxed mb-6">
          Are you sure you want to sign out? Your current upload session and active filters will be cleared.
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-text font-medium text-sm transition-all duration-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Footer info badge */}
        <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/[0.06] flex items-center justify-center gap-1.5 text-muted">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[10px] font-medium">Session tokens will be safely cleared from memory</span>
        </div>
      </div>
    </div>
  );
}
