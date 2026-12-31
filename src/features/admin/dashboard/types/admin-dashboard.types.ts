import type { Order } from "@/features/orders/types/order.types";

export interface AdminDashboardData {
  totalOrders: number;
  placedOrders: number;
  totalProducts: number;
  activeCustomers: number;
  recentOrders: Order[];
}
