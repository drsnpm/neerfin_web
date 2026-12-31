import { getCustomers } from "@/features/customers/services/customer.service";
import { adminOrderApi } from "@/features/orders/services/order-api";
import { getProducts } from "@/features/products/services/product.service";
import type { AdminDashboardData } from "../types/admin-dashboard.types";

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [orders, placedOrders, products, customers] = await Promise.all([
    adminOrderApi.list({ page: 0, size: 5 }),
    adminOrderApi.list({ page: 0, size: 1, status: "PLACED" }),
    getProducts({ page: 0, size: 1 }),
    getCustomers({ page: 0, size: 1, active: true }),
  ]);

  return {
    totalOrders: orders.totalElements,
    placedOrders: placedOrders.totalElements,
    totalProducts: products.totalElements,
    activeCustomers: customers.totalElements,
    recentOrders: orders.content,
  };
}
