"use client";

import { Star } from "lucide-react";
import "./reviews.css";

interface RatingSummaryBadgeProps {
  averageRating?: number | null;
  reviewCount?: number | null;
  size?: "sm" | "md";
  className?: string;
}

export default function RatingSummaryBadge({
  averageRating,
  reviewCount,
  size = "sm",
  className,
}: RatingSummaryBadgeProps) {
  const count = Number(reviewCount ?? 0);
  const avg = Number(averageRating ?? 0);

  if (count <= 0) {
    return null;
  }

  return (
    <div
      className={`rating-badge rating-badge-${size}${className ? ` ${className}` : ""}`}
      aria-label={`Rated ${avg.toFixed(1)} out of 5 from ${count} ${count === 1 ? "review" : "reviews"}`}
    >
      <Star size={size === "sm" ? 12 : 14} fill="currentColor" aria-hidden="true" />
      <span className="rating-badge-value">{avg.toFixed(1)}</span>
      <span className="rating-badge-count">({count})</span>
    </div>
  );
}
