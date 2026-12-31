import type { Cart } from "../types/storefront.types";

async function cartRequest<T>(
  path: string,
  method = "GET",
  body?: unknown
): Promise<T> {
  const response = await fetch(`/api/customer/${path}`, {
    method,
    headers: body
      ? { "Content-Type": "application/json" }
      : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Cart operation failed.");
  }

  return data as T;
}

export const cartService = {
  getCart: () => cartRequest<Cart>("cart"),

  addItem: (productId: number, quantity: number, cuttingOptionId: number) =>
    cartRequest<Cart>("cart/items", "POST", {
      productId,
      quantity,
      cuttingOptionId,
    }),

  updateItem: (
    cartItemId: number,
    quantity: number,
    cuttingOptionId: number
  ) =>
    cartRequest<Cart>(
      `cart/items/${cartItemId}`,
      "PATCH",
      {
        quantity,
        cuttingOptionId,
      }
    ),

  removeItem: (cartItemId: number) =>
    cartRequest<Cart>(
      `cart/items/${cartItemId}`,
      "DELETE"
    ),
};