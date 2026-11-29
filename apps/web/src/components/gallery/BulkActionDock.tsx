import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FolderArchive, RefreshCw, Trash2, X } from "lucide-react";
import type { BatchRenameTemplate, ZipExportProgress } from "../../services/zipExport";

export interface BulkActionDockProps {
  selectedCount: number;
  readySelectedCount: number;
  renameTemplate: BatchRenameTemplate;
  onTemplateChange: (template: BatchRenameTemplate) => void;
  onDownloadZip: () => void;
  onBatchDelete: () => void;
  onClearSelection: () => void;
  isExporting?: boolean;
  exportProgress?: ZipExportProgress | null;
  isDeleting?: boolean;
}

export function BulkActionDock({
  selectedCount,
  readySelectedCount,
  renameTemplate,
  onTemplateChange,
  onDownloadZip,
  onBatchDelete,
  onClearSelection,
  isExporting = false,
  exportProgress = null,
  isDeleting = false,
}: BulkActionDockProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <div className="fixed bottom-4 sm:bottom-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <motion.div
            role="region"
            aria-label="Bulk actions toolbar"
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto w-full max-w-3xl rounded-2xl sm:rounded-full backdrop-blur-2xl bg-white/95 dark:bg-[#141112]/95 border border-primary/25 dark:border-primary-neon/35 shadow-[0_18px_48px_-12px_rgba(153,0,17,0.3)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.75)] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            {/* Selection Counter & Clear */}
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-primary text-white text-xs font-bold">
                {selectedCount} selected
              </span>

              <button
                type="button"
                onClick={onClearSelection}
                disabled={isExporting || isDeleting}
                aria-label="Clear selection"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            {/* Export Template + Primary Bulk Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <select
                aria-label="Export filename format"
                value={renameTemplate}
                disabled={isExporting}
                onChange={(e) => onTemplateChange(e.target.value as BatchRenameTemplate)}
                className="px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06] border border-black/10 dark:border-white/12 text-xs font-medium text-text focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="default">Default AI Name</option>
                <option value="numbered">001-AI-Name</option>
                <option value="dated">YYYY-MM-DD-AI-Name</option>
              </select>

              <button
                type="button"
                onClick={onDownloadZip}
                disabled={readySelectedCount === 0 || isExporting || isDeleting}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#990011] to-[#E6001A] text-white text-xs font-semibold shadow-[0_6px_18px_rgba(153,0,17,0.3)] hover:shadow-[0_8px_24px_rgba(230,0,26,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>
                      {exportProgress
                        ? `Zipping ${exportProgress.completed}/${exportProgress.total}...`
                        : "Creating ZIP..."}
                    </span>
                  </>
                ) : (
                  <>
                    <FolderArchive className="w-3.5 h-3.5" />
                    <span>Download ZIP ({readySelectedCount})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onBatchDelete}
                disabled={isExporting || isDeleting}
                aria-label={`Delete ${selectedCount} selected photos`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-red-500/35 text-red-500 hover:bg-red-500/10 text-xs font-semibold transition-all disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
