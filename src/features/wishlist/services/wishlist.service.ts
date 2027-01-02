import type { WishlistIdsResponse, WishlistItem } from "../types/wishlist.types";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Wishlist request failed.");
  }

  return data as T;
}

export const wishlistService = {
  getWishlist(): Promise<WishlistItem[]> {
    return request<WishlistItem[]>("/api/customer/wishlist");
  },

  getWishlistIds(): Promise<WishlistIdsResponse> {
    return request<WishlistIdsResponse>("/api/customer/wishlist/ids");
  },

  add(productId: number): Promise<WishlistIdsResponse> {
    return request<WishlistIdsResponse>(`/api/customer/wishlist/${productId}`, {
      method: "POST",
    });
  },

  remove(productId: number): Promise<WishlistIdsResponse> {
    return request<WishlistIdsResponse>(`/api/customer/wishlist/${productId}`, {
      method: "DELETE",
    });
  },
};
