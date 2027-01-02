import type {
  AdminReviewPage,
  ProductReview,
  ProductReviewPage,
  ReviewEligibility,
} from "../types/review.types";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Review request failed.");
  }

  return data as T;
}

export const reviewService = {
  getProductReviews(
    productId: number,
    page = 0,
    size = 10
  ): Promise<ProductReviewPage> {
    return request<ProductReviewPage>(
      `/api/products/${productId}/reviews?page=${page}&size=${size}`
    );
  },

  getEligibility(productId: number): Promise<ReviewEligibility> {
    return request<ReviewEligibility>(
      `/api/customer/reviews/eligibility?productId=${productId}`
    );
  },

  createReview(
    productId: number,
    rating: number,
    comment: string
  ): Promise<ProductReview> {
    return request<ProductReview>("/api/customer/reviews", {
      method: "POST",
      body: JSON.stringify({
        productId,
        rating,
        comment: comment.trim() || null,
      }),
    });
  },

  updateReview(
    reviewId: number,
    rating: number,
    comment: string
  ): Promise<ProductReview> {
    return request<ProductReview>(`/api/customer/reviews/${reviewId}`, {
      method: "PUT",
      body: JSON.stringify({
        rating,
        comment: comment.trim() || null,
      }),
    });
  },

  deleteMyReview(reviewId: number): Promise<void> {
    return request<void>(`/api/customer/reviews/${reviewId}`, {
      method: "DELETE",
    });
  },

  getAdminReviews(params: {
    productId?: number;
    rating?: number;
    page?: number;
    size?: number;
  }): Promise<AdminReviewPage> {
    const query = new URLSearchParams({
      page: String(params.page ?? 0),
      size: String(params.size ?? 20),
    });
    if (params.productId) query.set("productId", String(params.productId));
    if (params.rating) query.set("rating", String(params.rating));
    return request<AdminReviewPage>(`/api/admin/reviews?${query.toString()}`);
  },

  deleteAdminReview(reviewId: number): Promise<void> {
    return request<void>(`/api/admin/reviews/${reviewId}`, {
      method: "DELETE",
    });
  },
};
