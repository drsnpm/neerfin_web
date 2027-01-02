import type {
  Cart,
  CheckoutSummary,
  CustomerAddress,
  Product,
  ProductCategory,
  ProductPage,
  SellingType,
} from "../types/storefront.types";

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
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
    throw new Error(
      data?.message || data?.error || "Something went wrong."
    );
  }

  return data as T;
}

export const storefrontApi = {
  async getAvailableCategories(): Promise<ProductCategory[]> {
    return request<ProductCategory[]>("/api/categories/available");
  },

  async getProducts(
    search = "",
    page = 0,
    categoryId?: number,
    sellingType?: SellingType
  ): Promise<ProductPage> {
    const params = new URLSearchParams({
      page: String(page),
      size: "12",
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (categoryId !== undefined) {
      params.set("categoryId", String(categoryId));
    }
    if (sellingType) {
      params.set("sellingType", sellingType);
    }

    return request<ProductPage>(`/api/products?${params}`);
  },

  async getProduct(id: number): Promise<Product> {
    return request<Product>(`/api/products/${id}`);
  },

  async getCart(): Promise<Cart> {
    return request<Cart>("/api/customer/cart");
  },

  async addToCart(
    productId: number,
    quantity: number,
    cuttingOptionId: number | null
  ): Promise<Cart> {
    await request("/api/customer/cart/items", {
      method: "POST",
      body: JSON.stringify({
        productId,
        quantity,
        cuttingOptionId,
      }),
    });

    return this.getCart();
  },

  async updateCartItem(
    cartItemId: number,
    quantity: number,
    cuttingOptionId: number | null
  ): Promise<Cart> {
    await request(`/api/customer/cart/items/${cartItemId}`, {
      method: "PATCH",
      body: JSON.stringify({
        quantity,
        cuttingOptionId,
      }),
    });

    return this.getCart();
  },

  async removeCartItem(cartItemId: number): Promise<Cart> {
    await request(`/api/customer/cart/items/${cartItemId}`, {
      method: "DELETE",
    });

    return this.getCart();
  },

  async clearCart(): Promise<Cart> {
    await request("/api/customer/cart/items", {
      method: "DELETE",
    });

    return this.getCart();
  },

  async getAddresses(): Promise<CustomerAddress[]> {
    const data = await request<unknown>("/api/customer/addresses");

    // Supports a plain array or common paginated response formats.
    if (Array.isArray(data)) {
      return data as CustomerAddress[];
    }

    if (data && typeof data === "object") {
      const result = data as {
        content?: CustomerAddress[];
        addresses?: CustomerAddress[];
      };

      return result.content ?? result.addresses ?? [];
    }

    return [];
  },

  async getCheckoutSummary(
    addressId: number
  ): Promise<CheckoutSummary> {
    return request<CheckoutSummary>("/api/customer/checkout/summary", {
      method: "POST",
      body: JSON.stringify({ addressId }),
    });
  },

};