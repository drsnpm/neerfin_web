"use client";

import { useState, type FormEvent } from "react";
import StarRating from "./StarRating";
import type { ProductReview } from "../types/review.types";

interface ReviewFormProps {
  initialReview?: ProductReview | null;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

export default function ReviewForm({
  initialReview,
  onSubmit,
  onCancel,
  submitLabel,
}: ReviewFormProps) {
  const [rating, setRating] = useState<number>(initialReview?.rating ?? 0);
  const [comment, setComment] = useState<string>(initialReview?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Please select a star rating from 1 to 5.");
      return;
    }

    if (comment.trim().length > 1000) {
      setError("Review text cannot exceed 1000 characters.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await onSubmit(rating, comment);
      if (!initialReview) {
        setRating(0);
        setComment("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <div className="review-form-rating-row">
        <label>Your rating *</label>
        <div className="review-form-stars">
          <StarRating
            value={rating}
            size={24}
            interactive
            onChange={(value) => {
              setRating(value);
              setError("");
            }}
            ariaLabel="Select star rating"
          />
          {rating > 0 && (
            <span className="review-form-rating-label">
              {RATING_LABELS[rating]}
            </span>
          )}
        </div>
      </div>

      <div className="review-form-field">
        <label htmlFor="review-comment">Your feedback (optional)</label>
        <textarea
          id="review-comment"
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="How was the freshness, cut quality, and delivery?"
        />
        <span className="review-form-counter">{comment.length}/1000</span>
      </div>

      {error && (
        <p className="review-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="review-form-actions">
        {onCancel && (
          <button
            type="button"
            className="review-btn-secondary"
            disabled={submitting}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="review-btn-primary"
          disabled={submitting}
        >
          {submitting
            ? "Saving..."
            : submitLabel ?? (initialReview ? "Update review" : "Submit review")}
        </button>
      </div>
    </form>
  );
}
