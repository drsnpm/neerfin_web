
import type { SellingType } from "@/lib/selling-type";

export type { SellingType };

export type InventoryTransactionType =
  | "STOCK_IN"
  | "STOCK_OUT"
  | "STOCK_ADJUSTMENT";

export interface InventoryProduct {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;

  sellingType: SellingType;

  pricePerKg: number | null;
  pricePerFish: number | null;

  minFishWeightGrams: number | null;
  maxFishWeightGrams: number | null;

  stockWeightGrams: number | null;
  stockFishCount: number | null;

  isAvailable: boolean | null;
  isActive: boolean | null;
}

export interface ProductPageResponse {
  products: InventoryProduct[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface StockUpdateRequest {
  transactionType: InventoryTransactionType;
  quantity: number;
  reason: string;
}

export interface StockTransaction {
  id: number;
  productId: number;
  productName: string;
  transactionType: InventoryTransactionType;
  quantityDelta: number;
  reason: string | null;
  createdById: number | null;
  createdByName: string | null;
  createdByMobileNumber: string | null;
  createdAt: string;
}
