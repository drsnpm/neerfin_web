export interface ProductReview {
  id: number;
  productId: number;
  customerName: string;
  rating: number;
  comment: string | null;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRatingSummary {
  averageRating: number;
  totalReviews: number;
  ratingCounts: Record<string, number>;
}

export interface ProductReviewPage {
  summary: ProductRatingSummary;
  reviews: ProductReview[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ReviewEligibility {
  canReview: boolean;
  hasDeliveredOrder: boolean;
  hasReviewed: boolean;
  myReview: ProductReview | null;
}

export interface AdminProductReview {
  id: number;
  productId: number;
  productName: string;
  customerId: number;
  customerName: string;
  customerMobile: string;
  rating: number;
  comment: string | null;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReviewPage {
  reviews: AdminProductReview[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
