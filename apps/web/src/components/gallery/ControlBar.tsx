import React, { useEffect, useRef } from "react";
import { Search, X, RefreshCw, Filter } from "lucide-react";

export interface ControlBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  totalCount: number;
  filteredCount: number;
}

export function ControlBar({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  onRefresh,
  isRefreshing = false,
  totalCount,
  filteredCount,
}: ControlBarProps) {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const isFiltered = Boolean(searchTerm.trim() || (statusFilter && statusFilter !== "ALL"));

  // Keyboard shortcut: '/' focuses the search box
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is already typing in an input or textarea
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
    <div className="backdrop-blur-2xl bg-white/70 dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] mb-6 flex flex-col gap-4">
      {/* Top Bar: Heading & Actions */}
      <div className="section-bar flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2
            id="gallery-heading"
            className="font-display tracking-display text-xl sm:text-2xl font-bold text-text m-0"
          >
            Processed Images ({totalCount})
          </h2>
          {isFiltered && (
            <span className="text-xs sm:text-sm text-muted font-medium">
              (Showing {filteredCount} filtered)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {isFiltered && (
            <button
              type="button"
              className="px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-medium text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              onClick={clearFilters}
              aria-label="Clear filters"
            >
              Clear Filters
            </button>
          )}

          <button
            type="button"
            className="px-3.5 py-1.5 rounded-xl border border-black/10 dark:border-white/10 text-xs sm:text-sm font-medium text-text hover:border-primary-neon/40 hover:bg-primary/5 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh image gallery"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 transition-transform duration-500 ${
                isRefreshing ? "animate-spin text-primary-neon" : ""
              }`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar: Search Input + Status Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-primary-neon transition-colors duration-200 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="search"
            role="searchbox"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by filename or Rekognition tag (Press '/' to focus)..."
            className="w-full pl-10 pr-20 py-2.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text placeholder-black/30 dark:placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all duration-200"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search input"
                className="p-1 rounded-md text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/5 dark:bg-white/10 text-muted border border-black/10 dark:border-white/10 pointer-events-none select-none">
              /
            </kbd>
          </div>
        </div>

        {/* Status Filter Combobox */}
        <div className="relative shrink-0">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
            <Filter className="w-3.5 h-3.5" />
          </div>
          <select
            role="combobox"
            aria-label="Filter by image processing status"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full sm:w-auto pl-9 pr-8 py-2.5 rounded-xl bg-white/80 dark:bg-[#121216] border border-black/10 dark:border-white/10 text-text text-sm font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all cursor-pointer appearance-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PROCESSING">Processing</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>
    </div>
  );
}
