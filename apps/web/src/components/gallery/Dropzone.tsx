import React, { useRef, useState } from "react";
import { UploadCloud, RefreshCw, Image as ImageIcon, FolderArchive, Sparkles } from "lucide-react";
import { BorderBeam } from "../ui/BorderBeam";
import { DotGridBg } from "../ui/CardBackgrounds";
import type { UploadProgress } from "../../hooks/useUpload";

export interface DropzoneProps {
  onFilesSelected: (files: FileList | null) => void | Promise<void>;
  isUploading?: boolean;
  uploading?: boolean;
  progress?: UploadProgress | null;
  disabled?: boolean;
}

export function Dropzone({
  onFilesSelected,
  isUploading,
  uploading: uploadingProp,
  progress = null,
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
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOpenFileDialog();
    }
  };

  const pct =
    progress && progress.total > 0
      ? Math.round((progress.completed / progress.total) * 100)
      : 0;

  return (
    <BorderBeam
      active={dragging || uploading}
      borderRadius={24}
      duration={4.2}
      className="group shadow-[0_12px_34px_-14px_rgba(153,0,17,0.12)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
    >
      <div
        role="button"
        tabIndex={isInteractive ? 0 : -1}
        aria-label="Drop JPEG or PNG images here or click to browse"
        aria-disabled={!isInteractive}
        aria-describedby="dropzone-instructions"
        className={`dropzone relative rounded-[22px] border border-dashed px-6 py-7 sm:px-8 sm:py-8 transition-all duration-300 backdrop-blur-2xl overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-6 ${
          dragging
            ? "dragging border-primary-neon bg-primary/10 dark:bg-primary/15 scale-[1.004]"
            : uploading
              ? "uploading border-amber-500/50 bg-amber-500/[0.04] cursor-wait"
              : "border-black/15 dark:border-white/12 bg-white/85 dark:bg-[#120f10]/85 hover:border-primary/45 dark:hover:border-primary-neon/50 cursor-pointer"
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
        <DotGridBg className="opacity-30 dark:opacity-15" />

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
              e.target.value = "";
            }
          }}
        />

        {/* Left: Primary Upload Prompt + Live Batch Progress */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 flex-1 min-w-0">
          <div className="shrink-0">
            {uploading ? (
              <div className="w-12 h-12 rounded-2xl bg-amber-500/12 border border-amber-500/25 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-amber-500 dark:text-amber-400 animate-spin" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#990011] to-[#E6001A] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(153,0,17,0.3)] group-hover:scale-105 transition-transform">
                <UploadCloud className="w-6 h-6" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <strong className="dropzone-title block font-display tracking-display text-lg sm:text-xl font-bold text-text">
              {uploading
                ? progress && progress.total > 1
                  ? `Uploading photos (${progress.completed} of ${progress.total})...`
                  : "Uploading your photos..."
                : dragging
                  ? "Release to start auto-renaming"
                  : "Drop JPG or PNG photos here — upload 1 or 100+ at once"}
            </strong>

            <p
              id="dropzone-instructions"
              className="dropzone-subtitle text-xs sm:text-sm text-muted mt-1 leading-relaxed"
            >
              {uploading && progress?.currentFile
                ? `Uploading: ${progress.currentFile}`
                : "Up to 15 MB per photo. Files are automatically named and ready for 1-click ZIP export."}
            </p>

            {uploading && (
              <div className="w-full max-w-md h-2 bg-black/10 dark:bg-white/10 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#990011] to-[#E6001A] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(12, pct)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Clear 3-Step Visual Loop Pills + Browse Trigger */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 shrink-0">
          <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-medium text-muted bg-black/[0.03] dark:bg-white/[0.04] px-3 py-1.5 rounded-full border border-black/8 dark:border-white/10">
            <ImageIcon className="w-3.5 h-3.5 text-primary dark:text-primary-neon" />
            <span>1. Drop</span>
            <span className="opacity-40">&rarr;</span>
            <Sparkles className="w-3.5 h-3.5 text-primary dark:text-primary-neon" />
            <span>2. Auto-Name</span>
            <span className="opacity-40">&rarr;</span>
            <FolderArchive className="w-3.5 h-3.5 text-primary dark:text-primary-neon" />
            <span>3. Export ZIP</span>
          </div>

          {!uploading && (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition-colors">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Browse Photos</span>
            </span>
          )}
        </div>
      </div>
    </BorderBeam>
  );
}
