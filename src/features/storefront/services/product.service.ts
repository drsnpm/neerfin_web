import type {
  Product,
  ProductPage,
} from "../types/storefront.types";

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Unable to load data.");
  }

  return data as T;
}

export const productService = {
  getProducts(search = "", page = 0): Promise<ProductPage> {
    const params = new URLSearchParams({
      page: String(page),
      size: "12",
      sortBy: "createdAt",
      direction: "DESC",
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    return request<ProductPage>(
      `/api/customer/products?${params.toString()}`
    );
  },

  getProduct(id: number): Promise<Product> {
    return request<Product>(`/api/customer/products/${id}`);
  },
};