import React from "react";

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  variant?: "rectangular" | "circular" | "text";
  className?: string;
}

export function Skeleton({
  width = "100%",
  height = "1rem",
  borderRadius = "4px",
  variant = "rectangular",
  className = "",
}: SkeletonProps) {
  return (
    <div
      className={`skeleton skeleton-${variant} ${className}`}
      style={{ width, height, borderRadius }}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton() {
  return (
    <article className="card skeleton-card" aria-hidden="true">
      <div className="thumb skeleton-thumb">
        <Skeleton height="100%" borderRadius="0" />
      </div>
      <div className="card-body">
        <Skeleton width="80%" height="1.25rem" />
        <Skeleton width="40%" height="0.875rem" />
        <div className="tags" style={{ marginTop: "0.5rem" }}>
          <Skeleton width="55px" height="18px" borderRadius="10px" />
          <Skeleton width="65px" height="18px" borderRadius="10px" />
        </div>
      </div>
    </article>
  );
}
