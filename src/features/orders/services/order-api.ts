import type {
  Order,
  OrderPage,
  OrderStatus,
  PlaceOrderRequest,
} from "../types/order.types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? String((data as { message: unknown }).message)
        : typeof data === "string" && data
          ? data
          : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return data as T;
}

export const customerOrderApi = {
  list(page = 0, size = 10) {
    return request<OrderPage>(`/api/customer/orders?page=${page}&size=${size}`);
  },
  detail(id: number) {
    return request<Order>(`/api/customer/orders/${id}`);
  },
  place(payload: PlaceOrderRequest) {
    return request<Order>("/api/customer/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  cancel(id: number) {
    return request<Order>(`/api/customer/orders/${id}/cancel`, { method: "POST" });
  },
};

export const adminOrderApi = {
  list(params: { page?: number; size?: number; status?: OrderStatus | ""; keyword?: string }) {
    const query = new URLSearchParams();
    query.set("page", String(params.page ?? 0));
    query.set("size", String(params.size ?? 20));
    if (params.status) query.set("status", params.status);
    if (params.keyword?.trim()) query.set("keyword", params.keyword.trim());
    return request<OrderPage>(`/api/admin/orders?${query.toString()}`);
  },
  detail(id: number) {
    return request<Order>(`/api/admin/orders/${id}`);
  },
  updateStatus(id: number, status: OrderStatus) {
    return request<Order>(`/api/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
  collectCod(id: number) {
    return request<Order>(`/api/admin/orders/${id}/collect-cod`, { method: "POST" });
  },
};
