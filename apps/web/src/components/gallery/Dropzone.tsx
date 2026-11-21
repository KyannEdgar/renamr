import React, { useRef, useState } from "react";
import { UploadCloud, RefreshCw, FileCheck } from "lucide-react";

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
      className={`dropzone group relative flex flex-col items-center justify-center p-8 sm:p-12 rounded-3xl border-2 border-dashed transition-all duration-300 backdrop-blur-2xl ${
        dragging
          ? "dragging border-primary-neon bg-primary/10 shadow-[0_0_35px_rgba(230,0,26,0.35)] scale-[1.01]"
          : uploading
            ? "uploading border-amber-500/50 bg-amber-500/5 cursor-wait"
            : "border-black/15 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] hover:border-primary-neon/50 hover:bg-primary/[0.02] cursor-pointer"
      }`}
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

      {/* Ambient center glow */}
      <div
        className="pointer-events-none absolute w-32 h-32 rounded-full bg-primary/15 blur-2xl group-hover:bg-primary/25 transition-all duration-500"
        aria-hidden="true"
      />

      {/* Icon Badge */}
      <div className="relative z-10 mb-3 flex items-center justify-center">
        {uploading ? (
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <RefreshCw className="w-7 h-7 text-amber-400 animate-spin" />
          </div>
        ) : dragging ? (
          <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary-neon/40 flex items-center justify-center shadow-[0_0_20px_rgba(230,0,26,0.5)]">
            <FileCheck className="w-7 h-7 text-primary-neon animate-bounce" />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary-neon/20 flex items-center justify-center group-hover:border-primary-neon/40 group-hover:scale-110 transition-all duration-300">
            <UploadCloud className="w-7 h-7 text-primary-neon" />
          </div>
        )}
      </div>

      <div className="dropzone-content relative z-10 flex flex-col items-center gap-1.5 text-center">
        <strong className="dropzone-title font-display tracking-display text-lg sm:text-xl font-bold text-text">
          {uploading
            ? "Uploading directly to S3..."
            : "Drop JPEG/PNG images here or press Enter to browse"}
        </strong>
        <p id="dropzone-instructions" className="dropzone-subtitle text-xs sm:text-sm text-muted max-w-md mx-auto leading-relaxed">
          Maximum file size 15 MB. Supported formats: JPEG (.jpg, .jpeg) and PNG (.png). Uploads stream directly to AWS S3.
        </p>

        {uploading && (
          <div className="w-48 h-1.5 bg-black/10 dark:bg-white/10 rounded-full mx-auto mt-4 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-primary-neon animate-pulse rounded-full w-full" />
          </div>
        )}
      </div>
    </div>
  );
}
