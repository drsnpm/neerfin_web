"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";

import { reviewService } from "../services/review.service";
import type { AdminReviewPage } from "../types/review.types";

export default function AdminReviewsPage() {
  const [data, setData] = useState<AdminReviewPage | null>(null);
  const [ratingFilter, setRatingFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = useCallback(
    async (nextPage: number) => {
      setLoading(true);
      setError("");
      try {
        const result = await reviewService.getAdminReviews({
          rating: ratingFilter ? Number(ratingFilter) : undefined,
          page: nextPage,
          size: 20,
        });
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
    [ratingFilter]
  );

  useEffect(() => {
    let active = true;

    reviewService
      .getAdminReviews({
        rating: ratingFilter ? Number(ratingFilter) : undefined,
        page: 0,
        size: 20,
      })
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
  }, [ratingFilter]);

  async function handleDelete(reviewId: number) {
    if (!window.confirm("Remove this customer review permanently?")) return;
    setDeletingId(reviewId);
    try {
      await reviewService.deleteAdminReview(reviewId);
      await load(page);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unable to delete review.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Reviews</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and moderate product feedback from verified customers.
          </p>
        </div>

        <select
          value={ratingFilter}
          onChange={(event) => setRatingFilter(event.target.value)}
          aria-label="Filter by star rating"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((star) => (
            <option key={star} value={star}>
              {star} {star === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4 font-semibold">Product</th>
              <th className="px-5 py-4 font-semibold">Customer</th>
              <th className="px-5 py-4 font-semibold">Rating</th>
              <th className="px-5 py-4 font-semibold">Feedback</th>
              <th className="px-5 py-4 font-semibold">Date</th>
              <th className="px-5 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                  Loading reviews...
                </td>
              </tr>
            ) : !data?.reviews.length ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                  No reviews found.
                </td>
              </tr>
            ) : (
              data.reviews.map((review) => (
                <tr key={review.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 font-medium text-gray-900">
                    <Link
                      href={`/admin/products/${review.productId}`}
                      className="text-emerald-700 hover:underline"
                    >
                      {review.productName}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">
                      {review.customerName || "Customer"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {review.customerMobile}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                      <Star size={12} fill="currentColor" aria-hidden="true" />
                      {review.rating}/5
                    </span>
                  </td>
                  <td className="max-w-md px-5 py-4 text-gray-700">
                    {review.comment || (
                      <span className="italic text-gray-400">No text</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={deletingId === review.id}
                      onClick={() => void handleDelete(review.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <button
            type="button"
            disabled={data.first}
            onClick={() => void load(page - 1)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-gray-600">
            Page {data.page + 1} of {data.totalPages}
          </span>
          <button
            type="button"
            disabled={data.last}
            onClick={() => void load(page + 1)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
