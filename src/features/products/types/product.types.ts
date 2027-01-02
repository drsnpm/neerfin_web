
import type { SellingType } from "@/lib/selling-type";

export type { SellingType };

export interface ProductImageRequest {
  imageUrl: string;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductImageResponse extends ProductImageRequest {
  id: number;
  createdAt: string;
}

export interface ProductCuttingOptionRequest {
  cuttingTypeId: number;
  additionalPrice: number;
  displayOrder: number;
}

export interface ProductCuttingOptionResponse {
  id: number;
  cuttingTypeId: number;
  cuttingTypeName: string;
  cuttingTypeActive: boolean;
  additionalPrice: number;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;

  sellingType: SellingType;

  pricePerKg: number | null;
  originalPricePerKg: number | null;
  pricePerFish: number | null;
  originalPricePerFish: number | null;
  discountPercentage?: number;

  minOrderWeightGrams: number | null;
  weightIncrementGrams: number | null;

  minFishWeightGrams: number | null;
  maxFishWeightGrams: number | null;

  stockWeightGrams: number | null;
  stockFishCount: number | null;

  isAvailable: boolean;
  isActive: boolean;

  images: ProductImageResponse[];
  cuttingOptions: ProductCuttingOptionResponse[];

  createdAt: string;
  updatedAt: string;
}

export interface ProductFormData {
  categoryId: number;
  name: string;
  description: string;

  sellingType: SellingType;

  pricePerKg: number | null;
  originalPricePerKg: number | null;
  pricePerFish: number | null;
  originalPricePerFish: number | null;

  minOrderWeightGrams: number | null;
  weightIncrementGrams: number | null;

  minFishWeightGrams: number | null;
  maxFishWeightGrams: number | null;

  images: ProductImageRequest[];
  cuttingOptions: ProductCuttingOptionRequest[];
}

export interface ProductPageResponse {
  products: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ProductFilters {
  page: number;
  size: number;
  search?: string;
  categoryId?: number;
  sellingType?: SellingType;
  isAvailable?: boolean;
  isActive?: boolean;
}

export interface ProductStatusUpdateRequest {
  isActive: boolean;
}

export interface ProductAvailabilityUpdateRequest {
  isAvailable: boolean;
}

/* Minimal fields used by the product form's dropdowns. */

export interface ProductCategoryOption {
  id: number;
  name: string;
  isActive?: boolean;
  active?: boolean;
}

export interface CuttingTypeOption {
  id: number;
  name: string;
  isActive?: boolean;
  active?: boolean;
}
