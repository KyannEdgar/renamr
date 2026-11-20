import React, { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";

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
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(26, 24, 24, 0.45)",
        backdropFilter: "blur(4px)",
        padding: "16px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: "440px",
          width: "100%",
          padding: "24px",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--shadow-float)",
          background: "var(--color-surface-card)",
          border: "1px solid var(--color-border-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "var(--radius-full)",
              background: "var(--color-status-error-bg)",
              color: "var(--color-status-error-text)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h2
              id="delete-dialog-title"
              style={{
                margin: 0,
                fontSize: "1.2rem",
                fontWeight: 700,
                color: "var(--color-text-main)",
              }}
            >
              Delete Image
            </h2>
            <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
              Permanent Removal
            </div>
          </div>
        </div>

        <p
          id="delete-dialog-desc"
          style={{
            margin: "0 0 20px",
            fontSize: "0.9rem",
            color: "var(--color-text-main)",
            lineHeight: 1.5,
          }}
        >
          Are you sure you want to permanently delete{" "}
          <strong style={{ wordBreak: "break-all" }}>&ldquo;{filename}&rdquo;</strong>? This will
          remove the asset from Amazon S3 and its metadata from DynamoDB. This action cannot be
          undone.
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => void onConfirm()}
            disabled={isDeleting}
            style={{
              background: "var(--color-accent-primary)",
              color: "var(--color-text-inverse)",
              borderColor: "var(--color-accent-primary)",
            }}
          >
            {isDeleting ? "Deleting..." : "Delete Image"}
          </button>
        </div>
      </div>
    </div>
  );
}
