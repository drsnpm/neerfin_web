"use client";

import { CheckCircle2 } from "lucide-react";
import StarRating from "./StarRating";
import type { ProductReview } from "../types/review.types";

interface ReviewListProps {
  reviews: ProductReview[];
  myReviewId?: number | null;
  onEditMine?: () => void;
  onDeleteMine?: (reviewId: number) => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ReviewList({
  reviews,
  myReviewId,
  onEditMine,
  onDeleteMine,
}: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <p className="review-empty">
        No customer reviews yet. Be the first to review after your order is delivered!
      </p>
    );
  }

  return (
    <ul className="review-list">
      {reviews.map((review) => {
        const isMine = myReviewId != null && review.id === myReviewId;
        return (
          <li
            key={review.id}
            className={`review-item${isMine ? " review-item-mine" : ""}`}
          >
            <div className="review-item-header">
              <div className="review-item-author">
                <strong>{review.customerName}</strong>
                {review.verifiedPurchase && (
                  <span className="review-verified-badge">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    Verified Purchase
                  </span>
                )}
                {isMine && <span className="review-mine-badge">Your review</span>}
              </div>
              <time className="review-item-date" dateTime={review.createdAt}>
                {formatDate(review.createdAt)}
              </time>
            </div>

            <div className="review-item-stars">
              <StarRating value={review.rating} size={15} />
            </div>

            {review.comment && (
              <p className="review-item-comment">{review.comment}</p>
            )}

            {isMine && (onEditMine || onDeleteMine) && (
              <div className="review-item-actions">
                {onEditMine && (
                  <button type="button" onClick={onEditMine}>
                    Edit
                  </button>
                )}
                {onDeleteMine && (
                  <button
                    type="button"
                    className="review-delete-action"
                    onClick={() => onDeleteMine(review.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
