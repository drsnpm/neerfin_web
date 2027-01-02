import type { SellingType } from "@/lib/selling-type";

export type { SellingType };

export interface ProductCategory {
  id: number;
  name: string;
}

export interface CuttingOption {
  id: number;
  cuttingTypeId: number;
  cuttingTypeName: string;
  additionalPrice: number | string;
  displayOrder: number;
}

export interface ProductImage {
  id?: number;
  imageUrl: string;
  isPrimary: boolean;
  displayOrder: number;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;
  sellingType: SellingType;
  pricePerKg: number | string | null;
  originalPricePerKg?: number | string | null;
  pricePerFish: number | string | null;
  originalPricePerFish?: number | string | null;
  discountPercentage?: number | null;
  averageRating?: number | null;
  reviewCount?: number | null;
  minOrderWeightGrams: number | null;
  weightIncrementGrams: number | null;
  minFishWeightGrams: number | null;
  maxFishWeightGrams: number | null;
  images: ProductImage[];
  cuttingOptions: CuttingOption[];
}

export interface ProductPage {
  products: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface CartItem {
  cartItemId: number;
  productId: number;
  productName: string;
  sellingType: SellingType;
  quantity: number;
  quantityUnit: string;
  basePrice: number | string;
  originalBasePrice?: number | string | null;
  discountAmount?: number | string | null;
  cuttingAdditionalPrice: number | string;
  baseSubtotal: number | string;
  cuttingSubtotal: number | string;
  effectiveUnitPrice: number | string;
  cuttingOptionId: number | null;
  cuttingName: string | null;
  subtotal: number | string;
  minOrderWeightGrams: number | null;
  weightIncrementGrams: number | null;
  minFishWeightGrams: number | null;
  maxFishWeightGrams: number | null;
  estimatedMinTotalWeightGrams: number | null;
  estimatedMaxTotalWeightGrams: number | null;
}

export interface Cart {
  cartId: number;
  customerId: number;
  itemCount: number;
  subtotal: number | string;
  items: CartItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerAddress {
  id: number;
  label?: string;
  fullAddress: string;
  city: string;
  postalCode: string;
  receiverName: string;
  receiverMobile: string;
  latitude: number | string | null;
  longitude: number | string | null;
  defaultAddress: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutSummary {
  addressId: number;
  fullAddress: string;
  city: string;
  postalCode: string;
  receiverName: string;
  receiverMobile: string;
  latitude: number | string | null;
  longitude: number | string | null;
  items: CartItem[];
  itemsSubtotal: number | string;
  deliveryFee: number | string;
  totalAmount: number | string;
}
