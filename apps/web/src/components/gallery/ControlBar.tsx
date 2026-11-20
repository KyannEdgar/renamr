import React from "react";
import { Search, X } from "lucide-react";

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
  const isFiltered = Boolean(searchTerm.trim() || (statusFilter && statusFilter !== "ALL"));

  const clearFilters = () => {
    onSearchChange("");
    onStatusChange("ALL");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        marginBottom: "20px",
      }}
    >
      {/* Top Bar: Section Title & Refresh */}
      <div
        className="section-bar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
          <h2 id="gallery-heading" style={{ margin: 0 }}>
            Processed Images ({totalCount})
          </h2>
          {isFiltered && (
            <span
              style={{
                fontSize: "0.82rem",
                color: "var(--color-text-muted)",
                fontWeight: 500,
              }}
            >
              (Showing {filteredCount} filtered)
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {isFiltered && (
            <button
              type="button"
              className="btn"
              onClick={clearFilters}
              style={{ padding: "6px 12px", fontSize: "0.8rem" }}
            >
              Clear Filters
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh image gallery"
            style={{
              padding: "6px 12px",
              fontSize: "0.85rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                transition: "transform 0.5s ease",
                transform: isRefreshing ? "rotate(360deg)" : "none",
              }}
            >
              ↻
            </span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Row: Search Input & Status Dropdown */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: "12px",
          alignItems: "center",
        }}
      >
        {/* Search Input */}
        <div style={{ position: "relative", width: "100%" }}>
          <span
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--color-text-muted)",
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
            }}
            aria-hidden="true"
          >
            <Search className="w-4 h-4" />
          </span>
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by filename or label (e.g., golden retriever, mountain)..."
            aria-label="Filter images by filename or label"
            style={{
              width: "100%",
              padding: "10px 36px 10px 36px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--color-border-subtle)",
              background: "var(--color-surface-card)",
              color: "var(--color-text-main)",
              fontSize: "0.88rem",
              boxSizing: "border-box",
              fontFamily: "inherit",
              outline: "none",
              transition: "var(--transition-fast)",
            }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search input"
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "var(--color-text-muted)",
                cursor: "pointer",
                padding: "4px 8px",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status Dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter images by processing status"
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--color-border-subtle)",
            background: "var(--color-surface-card)",
            color: "var(--color-text-main)",
            fontSize: "0.88rem",
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
            outline: "none",
            minWidth: "140px",
          }}
        >
          <option value="ALL">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PROCESSING">Processing</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>
    </div>
  );
}
