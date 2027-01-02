import type { SellingType } from "@/lib/selling-type";

export interface WishlistItem {
  wishlistItemId: number;
  productId: number;
  categoryId: number;
  categoryName: string;
  productName: string;
  sellingType: SellingType;
  pricePerKg: number | string | null;
  originalPricePerKg: number | string | null;
  pricePerFish: number | string | null;
  originalPricePerFish: number | string | null;
  discountPercentage: number;
  averageRating: number;
  reviewCount: number;
  primaryImageUrl: string | null;
  isAvailable: boolean;
  isActive: boolean;
  addedAt: string;
}

export interface WishlistIdsResponse {
  productIds: number[];
}
