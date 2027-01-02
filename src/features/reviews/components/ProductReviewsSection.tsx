"use client";

import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";

import { useCustomer } from "@/features/customer/context/CustomerProvider";
import { reviewService } from "../services/review.service";
import type {
  ProductReviewPage,
  ReviewEligibility,
} from "../types/review.types";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";
import StarRating from "./StarRating";
import "./reviews.css";

interface ProductReviewsSectionProps {
  productId: number;
}

export default function ProductReviewsSection({
  productId,
}: ProductReviewsSectionProps) {
  const { customer, openModal } = useCustomer();
  const [data, setData] = useState<ProductReviewPage | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [editingMine, setEditingMine] = useState(false);

  const loadReviews = useCallback(
    async (nextPage: number) => {
      setLoading(true);
      setError("");
      try {
        const result = await reviewService.getProductReviews(
          productId,
          nextPage,
          10
        );
        setData(result);
        setPage(nextPage);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load reviews."
        );
      } finally {
        setLoading(false);
      }
    },
    [productId]
  );

  const loadEligibility = useCallback(async () => {
    if (!customer) {
      setEligibility(null);
      return;
    }
    try {
      const result = await reviewService.getEligibility(productId);
      setEligibility(result);
    } catch {
      setEligibility(null);
    }
  }, [customer, productId]);

  useEffect(() => {
    let active = true;

    reviewService
      .getProductReviews(productId, 0, 10)
      .then((result) => {
        if (!active) return;
        setData(result);
        setPage(0);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to load reviews."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    let active = true;

    if (!customer) {
      Promise.resolve().then(() => {
        if (active) setEligibility(null);
      });
      return () => {
        active = false;
      };
    }

    reviewService
      .getEligibility(productId)
      .then((result) => {
        if (active) setEligibility(result);
      })
      .catch(() => {
        if (active) setEligibility(null);
      });

    return () => {
      active = false;
    };
  }, [customer, productId]);

  async function handleCreate(rating: number, comment: string) {
    await reviewService.createReview(productId, rating, comment);
    await Promise.all([loadReviews(0), loadEligibility()]);
  }

  async function handleUpdate(rating: number, comment: string) {
    if (!eligibility?.myReview) return;
    await reviewService.updateReview(eligibility.myReview.id, rating, comment);
    setEditingMine(false);
    await Promise.all([loadReviews(page), loadEligibility()]);
  }

  async function handleDelete(reviewId: number) {
    if (!window.confirm("Delete your review?")) return;
    try {
      await reviewService.deleteMyReview(reviewId);
      setEditingMine(false);
      await Promise.all([loadReviews(0), loadEligibility()]);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unable to delete review.");
    }
  }

  const summary = data?.summary;
  const totalReviews = summary?.totalReviews ?? 0;

  return (
    <section
      id="customer-reviews"
      className="reviews-section"
      aria-labelledby="reviews-heading"
    >
      <h2 id="reviews-heading" className="reviews-heading">
        Customer Reviews
      </h2>

      <div className="reviews-layout">
        {/* Left: rating summary & write/edit box */}
        <div className="reviews-summary-card">
          <div className="reviews-score-row">
            <span className="reviews-score-big">
              {totalReviews > 0 ? summary!.averageRating.toFixed(1) : "—"}
            </span>
            <div>
              <StarRating value={summary?.averageRating ?? 0} size={18} />
              <p className="reviews-score-count">
                {totalReviews === 0
                  ? "No ratings yet"
                  : `Based on ${totalReviews} ${totalReviews === 1 ? "review" : "reviews"}`}
              </p>
            </div>
          </div>

          <div className="reviews-bars" aria-label="Rating breakdown">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = Number(summary?.ratingCounts?.[String(star)] ?? 0);
              const pct =
                totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
              return (
                <div key={star} className="reviews-bar-row">
                  <span className="reviews-bar-label">
                    {star} <Star size={11} fill="currentColor" aria-hidden="true" />
                  </span>
                  <div className="reviews-bar-track">
                    <div
                      className="reviews-bar-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="reviews-bar-count">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="reviews-write-box">
            {!customer ? (
              <div className="reviews-prompt">
                <p>Purchased this product? Sign in to leave a rating and review.</p>
                <button
                  type="button"
                  className="review-btn-primary"
                  onClick={() => openModal("login")}
                >
                  Sign in to review
                </button>
              </div>
            ) : editingMine && eligibility?.myReview ? (
              <>
                <h3>Edit your review</h3>
                <ReviewForm
                  initialReview={eligibility.myReview}
                  onSubmit={handleUpdate}
                  onCancel={() => setEditingMine(false)}
                />
              </>
            ) : eligibility?.hasReviewed ? (
              <div className="reviews-prompt">
                <p>Thanks for sharing your feedback on this product!</p>
                <button
                  type="button"
                  className="review-btn-secondary"
                  onClick={() => setEditingMine(true)}
                >
                  Edit my review
                </button>
              </div>
            ) : eligibility?.canReview ? (
              <>
                <h3>Write a review</h3>
                <ReviewForm onSubmit={handleCreate} />
              </>
            ) : (
              <div className="reviews-prompt">
                <p>
                  Only customers who have received this product can submit a verified review.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: review list */}
        <div className="reviews-list-card">
          {loading ? (
            <p className="review-empty">Loading reviews...</p>
          ) : error ? (
            <p className="review-form-error" role="alert">
              {error}
            </p>
          ) : (
            <>
              <ReviewList
                reviews={data?.reviews ?? []}
                myReviewId={eligibility?.myReview?.id ?? null}
                onEditMine={() => setEditingMine(true)}
                onDeleteMine={(id) => void handleDelete(id)}
              />

              {data && data.totalPages > 1 && (
                <div className="reviews-pagination">
                  <button
                    type="button"
                    disabled={data.first}
                    onClick={() => void loadReviews(page - 1)}
                  >
                    Previous
                  </button>
                  <span>
                    Page {data.page + 1} of {data.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={data.last}
                    onClick={() => void loadReviews(page + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
