import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ImagePlus, SearchX } from "lucide-react";
import type { ImageItem } from "../../types";
import { CardSkeleton } from "../common/Skeleton";
import { ControlBar, type SortOrder, type ViewMode } from "./ControlBar";
import { ImageCard } from "./ImageCard";
import { BulkActionDock } from "./BulkActionDock";
import { DeleteConfirmModal } from "./DeleteConfirmModal";
import {
  exportImagesAsZip,
  type BatchRenameTemplate,
  type ZipExportProgress,
} from "../../services/zipExport";

export interface ImageGridProps {
  items: ImageItem[];
  isLoading?: boolean;
  onRefresh: () => void;
  onDelete?: (imageId: string) => Promise<void>;
  onNotify?: (message: string) => void;
  onError?: (message: string) => void;
}

export function ImageGrid({
  items,
  isLoading = false,
  onRefresh,
  onDelete,
  onNotify,
  onError,
}: ImageGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Multi-select state with Shift+Click anchor tracking
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const lastClickedIndexRef = useRef<number | null>(null);

  // Batch ZIP & Delete state
  const [renameTemplate, setRenameTemplate] = useState<BatchRenameTemplate>("default");
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [exportProgress, setExportProgress] = useState<ZipExportProgress | null>(null);
  const [showBatchDeleteModal, setShowBatchDeleteModal] = useState(false);
  const [isBatchDeleting, setIsBatchDeleting] = useState(false);

  const prefersReduced = useReducedMotion();

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;

      const matchesOriginal = item.originalFilename.toLowerCase().includes(query);
      const matchesGenerated = Boolean(
        item.generatedFilename && item.generatedFilename.toLowerCase().includes(query)
      );
      const matchesLabels = Boolean(
        item.labels && item.labels.some((lbl) => lbl.name.toLowerCase().includes(query))
      );

      return matchesOriginal || matchesGenerated || matchesLabels;
    });

    if (sortOrder === "name") {
      return [...filtered].sort((a, b) => {
        const nameA = (a.generatedFilename ?? a.originalFilename).toLowerCase();
        const nameB = (b.generatedFilename ?? b.originalFilename).toLowerCase();
        return nameA.localeCompare(nameB);
      });
    }

    return [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [items, searchTerm, statusFilter, sortOrder]);

  const readyAllItems = useMemo(
    () => items.filter((img) => img.status === "COMPLETED" && (img.downloadUrl || img.previewUrl)),
    [items]
  );

  const selectedItems = useMemo(
    () => items.filter((img) => selectedIds.has(img.imageId)),
    [items, selectedIds]
  );

  const readySelectedItems = useMemo(
    () =>
      selectedItems.filter(
        (img) => img.status === "COMPLETED" && (img.downloadUrl || img.previewUrl)
      ),
    [selectedItems]
  );

  const allVisibleSelected =
    filteredItems.length > 0 &&
    filteredItems.every((item) => selectedIds.has(item.imageId));

  const handleToggleSelect = (imageId: string, shiftKey: boolean) => {
    const currentIndex = filteredItems.findIndex((it) => it.imageId === imageId);
    const anchorIndex = lastClickedIndexRef.current;
    if (currentIndex !== -1) {
      lastClickedIndexRef.current = currentIndex;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && anchorIndex !== null && currentIndex !== -1) {
        const start = Math.min(anchorIndex, currentIndex);
        const end = Math.max(anchorIndex, currentIndex);
        for (let i = start; i <= end; i++) {
          const target = filteredItems[i];
          if (target) next.add(target.imageId);
        }
      } else if (next.has(imageId)) {
        next.delete(imageId);
      } else {
        next.add(imageId);
      }
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    setSelectedIds((prev) => {
      if (allVisibleSelected) {
        const next = new Set(prev);
        filteredItems.forEach((it) => next.delete(it.imageId));
        return next;
      }
      const next = new Set(prev);
      filteredItems.forEach((it) => next.add(it.imageId));
      return next;
    });
  };

  const runZipExport = async (targets: ImageItem[]) => {
    if (isExportingZip || targets.length === 0) return;
    setIsExportingZip(true);
    setExportProgress({ completed: 0, total: targets.length, skipped: 0 });
    try {
      const result = await exportImagesAsZip(targets, {
        template: renameTemplate,
        onProgress: setExportProgress,
      });
      onNotify?.(
        result.skippedCount > 0
          ? `Exported ${result.exportedCount} photos to ZIP (${result.skippedCount} skipped).`
          : `Exported ${result.exportedCount} renamed photos as ${result.archiveName}.`
      );
    } catch (err: unknown) {
      onError?.(err instanceof Error ? err.message : "ZIP export failed.");
    } finally {
      setIsExportingZip(false);
      setExportProgress(null);
    }
  };

  const handleConfirmBatchDelete = async () => {
    if (!onDelete || isBatchDeleting || selectedIds.size === 0) return;
    setIsBatchDeleting(true);
    const idsToDelete = Array.from(selectedIds);
    try {
      await Promise.all(idsToDelete.map((id) => onDelete(id)));
      setSelectedIds(new Set());
      setShowBatchDeleteModal(false);
      onNotify?.(`Removed ${idsToDelete.length} selected photos.`);
    } catch (err: unknown) {
      onError?.(err instanceof Error ? err.message : "Some photos could not be deleted.");
    } finally {
      setIsBatchDeleting(false);
    }
  };

  return (
    <section aria-labelledby="gallery-heading" className="w-full pb-20">
      <ControlBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        selectedCount={selectedIds.size}
        allVisibleSelected={allVisibleSelected}
        onToggleSelectAll={handleToggleSelectAll}
        readyCount={readyAllItems.length}
        isExportingZip={isExportingZip}
        onDownloadAllZip={() => void runZipExport(readyAllItems)}
        onRefresh={onRefresh}
        isRefreshing={isLoading}
        totalCount={items.length}
        filteredCount={filteredItems.length}
      />

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          aria-busy="true"
          aria-label="Loading gallery photos"
        >
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <div
          className="empty backdrop-blur-2xl bg-white/75 dark:bg-white/[0.02] border border-black/10 dark:border-white/10 rounded-3xl p-12 text-center flex flex-col items-center gap-3 text-muted shadow-[0_8px_28px_-12px_rgba(26,24,24,0.08)] dark:shadow-none"
          role="status"
        >
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary dark:text-primary-neon">
            <ImagePlus className="w-6 h-6" />
          </div>
          <p className="font-display tracking-display text-lg font-bold text-text m-0">
            No photos uploaded yet
          </p>
          <p className="text-sm text-muted max-w-sm m-0">
            Drop JPEG or PNG images above—upload one picture or 100 at once to rename them cleanly.
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div
          className="empty backdrop-blur-2xl bg-white/75 dark:bg-white/[0.02] border border-black/10 dark:border-white/10 rounded-3xl p-10 text-center flex flex-col items-center gap-3 text-muted"
          role="status"
        >
          <SearchX className="w-8 h-8 text-muted/70" />
          <div>
            No photos match your filter{searchTerm ? ` "${searchTerm}"` : ""}.
          </div>
          <button
            type="button"
            className="btn px-4 py-2 rounded-xl border border-black/10 dark:border-white/12 hover:bg-black/5 dark:hover:bg-white/5 text-text font-medium text-xs transition-colors cursor-pointer"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("ALL");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "list" ? (
        <div className="flex flex-col gap-2.5">
          {filteredItems.map((item) => (
            <ImageCard
              key={item.imageId}
              item={item}
              viewMode="list"
              selected={selectedIds.has(item.imageId)}
              onToggleSelect={handleToggleSelect}
              onRefresh={onRefresh}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <motion.div
              key={item.imageId}
              layout={!prefersReduced}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <ImageCard
                item={item}
                viewMode="grid"
                selected={selectedIds.has(item.imageId)}
                onToggleSelect={handleToggleSelect}
                onRefresh={onRefresh}
                onDelete={onDelete}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Floating Bottom Batch Export & Delete Bar */}
      <BulkActionDock
        selectedCount={selectedIds.size}
        readySelectedCount={readySelectedItems.length}
        renameTemplate={renameTemplate}
        onTemplateChange={setRenameTemplate}
        onDownloadZip={() => void runZipExport(readySelectedItems)}
        onBatchDelete={() => setShowBatchDeleteModal(true)}
        onClearSelection={() => setSelectedIds(new Set())}
        isExporting={isExportingZip}
        exportProgress={exportProgress}
        isDeleting={isBatchDeleting}
      />

      <DeleteConfirmModal
        isOpen={showBatchDeleteModal}
        filename=""
        count={selectedIds.size}
        isDeleting={isBatchDeleting}
        onConfirm={handleConfirmBatchDelete}
        onClose={() => setShowBatchDeleteModal(false)}
      />
    </section>
  );
}
