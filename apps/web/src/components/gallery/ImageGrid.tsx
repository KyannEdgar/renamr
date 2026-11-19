import type { ImageItem } from "../../types";
import { CardSkeleton } from "../common/Skeleton";
import { ImageCard } from "./ImageCard";

export interface ImageGridProps {
  items: ImageItem[];
  isLoading?: boolean;
  onRefresh: () => void;
  onDelete?: (imageId: string) => Promise<void>;
}

export function ImageGrid({ items, isLoading = false, onRefresh, onDelete }: ImageGridProps) {
  return (
    <section aria-labelledby="gallery-heading">
      <div className="section-bar">
        <h2 id="gallery-heading">Processed Images ({items.length})</h2>
        <button type="button" onClick={onRefresh}>
          Refresh
        </button>
      </div>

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
      ) : (
        <div className="grid">
          {items.map((item) => (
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
