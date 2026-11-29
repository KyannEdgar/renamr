import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Search,
  X,
  RefreshCw,
  ArrowUpDown,
  LayoutGrid,
  List,
  FolderArchive,
  CheckSquare,
  Square,
} from "lucide-react";

export type SortOrder = "newest" | "name";
export type ViewMode = "grid" | "list";

export interface ControlBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  sortOrder?: SortOrder;
  onSortChange?: (sort: SortOrder) => void;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  selectedCount?: number;
  allVisibleSelected?: boolean;
  onToggleSelectAll?: () => void;
  readyCount?: number;
  isExportingZip?: boolean;
  onDownloadAllZip?: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  totalCount: number;
  filteredCount: number;
}

const STATUS_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "COMPLETED", label: "Ready" },
  { value: "PROCESSING", label: "Analyzing" },
  { value: "FAILED", label: "Failed" },
];

export function ControlBar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortOrder = "newest",
  onSortChange,
  viewMode = "grid",
  onViewModeChange,
  selectedCount = 0,
  allVisibleSelected = false,
  onToggleSelectAll,
  readyCount = 0,
  isExportingZip = false,
  onDownloadAllZip,
  onRefresh,
  isRefreshing = false,
  totalCount,
  filteredCount,
}: ControlBarProps) {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const prefersReduced = useReducedMotion();
  const isFiltered = Boolean(searchTerm.trim() || (statusFilter && statusFilter !== "ALL"));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const clearFilters = () => {
    onSearchChange("");
    onStatusChange("ALL");
  };

  return (
    <div className="backdrop-blur-2xl bg-white/85 dark:bg-[#120f10]/85 border border-black/10 dark:border-white/12 rounded-2xl p-4 sm:p-5 shadow-[0_10px_30px_-14px_rgba(26,24,24,0.08)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.45)] mb-6 flex flex-col gap-4">
      {/* Top Row: Heading, Bulk Select, Download All ZIP, Sort, View Toggle, Refresh */}
      <div className="section-bar flex items-center justify-between flex-wrap gap-3 m-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h2
            id="gallery-heading"
            className="font-display tracking-display text-xl sm:text-2xl font-bold text-text m-0"
          >
            Your Photos ({totalCount})
          </h2>

          {isFiltered && (
            <span className="text-xs sm:text-sm text-muted font-medium">
              ({filteredCount} showing)
            </span>
          )}

          {totalCount > 0 && onToggleSelectAll && (
            <button
              type="button"
              onClick={onToggleSelectAll}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-black/10 dark:border-white/12 bg-black/[0.03] dark:bg-white/[0.04] hover:border-primary/40 text-xs font-semibold text-text transition-colors cursor-pointer"
            >
              {allVisibleSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-primary dark:text-primary-neon" />
              ) : (
                <Square className="w-3.5 h-3.5 text-muted" />
              )}
              <span>
                {allVisibleSelected ? "Deselect All" : "Select All"}
              </span>
              {selectedCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-primary text-white text-[10px]">
                  {selectedCount}
                </span>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {readyCount > 0 && onDownloadAllZip && (
            <button
              type="button"
              onClick={onDownloadAllZip}
              disabled={isExportingZip}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#990011] to-[#E6001A] text-white text-xs font-semibold shadow-[0_6px_18px_rgba(153,0,17,0.28)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {isExportingZip ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FolderArchive className="w-3.5 h-3.5" />
              )}
              <span>
                {isExportingZip ? "Zipping..." : `Download All ZIP (${readyCount})`}
              </span>
            </button>
          )}

          {isFiltered && (
            <button
              type="button"
              className="px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/12 text-xs font-medium text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              onClick={clearFilters}
              aria-label="Clear filters"
            >
              Clear Filters
            </button>
          )}

          {onSortChange && (
            <button
              type="button"
              onClick={() => onSortChange(sortOrder === "newest" ? "name" : "newest")}
              aria-label={`Sort photos by ${sortOrder === "newest" ? "name" : "newest"}`}
              className="px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/12 text-xs sm:text-sm font-medium text-text hover:border-primary/40 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-muted" />
              <span>{sortOrder === "newest" ? "Newest" : "Name A-Z"}</span>
            </button>
          )}

          {onViewModeChange && (
            <div
              role="group"
              aria-label="Gallery layout"
              className="inline-flex items-center p-0.5 rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.03] dark:bg-white/[0.04]"
            >
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-white/15 text-primary dark:text-primary-neon shadow-sm"
                    : "text-muted hover:text-text"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                onClick={() => onViewModeChange("list")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white dark:bg-white/15 text-primary dark:text-primary-neon shadow-sm"
                    : "text-muted hover:text-text"
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            className="px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/12 text-xs sm:text-sm font-medium text-text hover:border-primary/40 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh photo gallery"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                isRefreshing ? "animate-spin text-primary dark:text-primary-neon" : ""
              }`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: Instant Search + Status Tabs */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-primary pointer-events-none" />
          <input
            ref={searchInputRef}
            type="search"
            role="searchbox"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by photo name or detected subject (Press '/' to focus)..."
            className="w-full pl-10 pr-20 py-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-text placeholder-black/35 dark:placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search input"
                className="p-1 rounded-md text-muted hover:text-text cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/5 dark:bg-white/10 text-muted border border-black/10 dark:border-white/10 pointer-events-none select-none">
              /
            </kbd>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter photos by status"
          className="inline-flex items-center p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 overflow-x-auto shrink-0"
        >
          {STATUS_OPTIONS.map((option) => {
            const active = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusChange(option.value)}
                className={`relative z-10 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active ? "text-white" : "text-muted hover:text-text"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "dashboard-status-pill"}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#990011] to-[#E6001A] shadow-sm -z-10"
                    aria-hidden="true"
                  />
                )}
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
