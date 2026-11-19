import React, { useRef, useState } from "react";

export interface DropzoneProps {
  onFilesSelected: (files: FileList | null) => void | Promise<void>;
  isUploading?: boolean;
  uploading?: boolean;
  disabled?: boolean;
}

export function Dropzone({
  onFilesSelected,
  isUploading,
  uploading: uploadingProp,
  disabled = false,
}: DropzoneProps) {
  const uploading = isUploading ?? uploadingProp ?? false;
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isInteractive = !uploading && !disabled;

  const handleOpenFileDialog = () => {
    if (isInteractive) {
      fileInputRef.current?.click();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    // WCAG 2.1.1: Keyboard accessibility for button role
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOpenFileDialog();
    }
  };

  return (
    <div
      role="button"
      tabIndex={isInteractive ? 0 : -1}
      aria-label="Drop JPEG or PNG images here or click to browse"
      aria-disabled={!isInteractive}
      aria-describedby="dropzone-instructions"
      className={`dropzone ${dragging ? "dragging" : ""} ${uploading ? "uploading" : ""}`}
      onClick={handleOpenFileDialog}
      onKeyDown={handleKeyDown}
      onDragOver={(e) => {
        e.preventDefault();
        if (isInteractive) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (isInteractive && e.dataTransfer.files?.length) {
          void onFilesSelected(e.dataTransfer.files);
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        hidden
        tabIndex={-1}
        aria-hidden="true"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          if (e.target.files?.length) {
            void onFilesSelected(e.target.files);
            e.target.value = ""; // Reset so same file can be re-uploaded
          }
        }}
      />
      <div className="dropzone-content">
        <strong className="dropzone-title">
          {uploading
            ? "Uploading directly to S3..."
            : "Drop JPEG/PNG images here or press Enter to browse"}
        </strong>
        <p id="dropzone-instructions" className="dropzone-subtitle">
          Maximum file size 15 MB. Supported formats: JPEG (.jpg, .jpeg) and PNG (.png).
        </p>
      </div>
    </div>
  );
}
