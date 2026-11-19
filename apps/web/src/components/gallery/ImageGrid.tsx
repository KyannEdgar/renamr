import { useMemo, useState } from "react";
import type { ImageItem } from "../../types";
import { CardSkeleton } from "../common/Skeleton";
import { ControlBar } from "./ControlBar";
import { ImageCard } from "./ImageCard";

export interface ImageGridProps {
  items: ImageItem[];
  isLoading?: boolean;
  onRefresh: () => void;
  onDelete?: (imageId: string) => Promise<void>;
}

export function ImageGrid({ items, isLoading = false, onRefresh, onDelete }: ImageGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // 1. Status Filter
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }

      // 2. Search Term Filter
      const query = searchTerm.trim().toLowerCase();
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
  }, [items, searchTerm, statusFilter]);

  return (
    <section aria-labelledby="gallery-heading">
      <ControlBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onRefresh={onRefresh}
        isRefreshing={isLoading}
        totalCount={items.length}
        filteredCount={filteredItems.length}
      />

      {isLoading ? (
        <div className="grid" aria-busy="true" aria-label="Loading gallery images">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <div className="empty" role="status">
          No images uploaded yet.
        </div>
      ) : filteredItems.length === 0 ? (
        <div
          className="empty"
          role="status"
          style={{
            padding: "36px 20px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div>No images match your search filter &ldquo;{searchTerm}&rdquo;.</div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("ALL");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid">
          {filteredItems.map((item) => (
            <ImageCard
              key={item.imageId}
              item={item}
              onRefresh={onRefresh}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
