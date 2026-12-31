export type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PACKED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "CASH_ON_DELIVERY";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
import type { SellingType } from "@/lib/selling-type";

export type { SellingType };

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  sellingType: SellingType;
  quantity: number;
  quantityUnit: string;
  baseUnitPrice: number;
  cuttingOptionId: number | null;
  cuttingName: string | null;
  cuttingPrice: number;
  effectiveUnitPrice: number;
  lineTotal: number;
}

export interface OrderStatusHistory {
  status: OrderStatus;
  changedByName: string | null;
  note: string | null;
  createdAt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customerName: string;
  customerMobile: string;
  deliveryAddress: string;
  deliveryReceiverName: string;
  deliveryReceiverMobile: string;
  city: string;
  postalCode: string;
  items: OrderItem[];
  statusHistory: OrderStatusHistory[];
  itemsSubtotal: number;
  deliveryFee: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPage {
  content: Order[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface PlaceOrderRequest {
  addressId: number;
}

export const ORDER_STATUSES: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export function formatOrderStatus(status: OrderStatus) {
  return status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

export function formatPaymentStatus(status: PaymentStatus) {
  return status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}
