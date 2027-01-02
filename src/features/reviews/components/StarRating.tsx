"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  ariaLabel?: string;
}

export default function StarRating({
  value,
  size = 16,
  interactive = false,
  onChange,
  ariaLabel = "Rating",
}: StarRatingProps) {
  if (interactive) {
    return (
      <div className="star-rating-input" role="radiogroup" aria-label={ariaLabel}>
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
              className={`star-rating-btn${active ? " is-active" : ""}`}
              onClick={() => onChange?.(star)}
            >
              <Star
                size={size}
                fill={active ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    );
  }

  const displayValue = Number.isFinite(value)
    ? Math.min(5, Math.max(0, value))
    : 0;

  return (
    <span
      className="star-rating-display"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercent = Math.min(
          100,
          Math.max(0, (displayValue - star + 1) * 100)
        );

        return (
          <span
            key={star}
            className="star-rating-item"
            style={{ width: size, height: size }}
          >
            <Star
              size={size}
              className="star-empty"
              aria-hidden="true"
            />
            <span
              className="star-rating-fill"
              style={{ width: `${fillPercent}%` }}
            >
              <Star
                size={size}
                className="star-filled"
                fill="currentColor"
                aria-hidden="true"
              />
            </span>
          </span>
        );
      })}
    </span>
  );
}
