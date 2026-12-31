import type {
  Product,
  ProductFormData,
  ProductPageResponse,
  ProductFilters,
  ProductStatusUpdateRequest,
  ProductAvailabilityUpdateRequest,
} from "../types/product.types";

const API_URL = "/api/admin/products";

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let message = "Something went wrong.";

    try {
      const data = await response.json();
      message =
        data.message ||
        data.error ||
        data.detail ||
        message;
    } catch {
      // Keep the fallback message if the response is not JSON.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function getProducts(
  filters: ProductFilters
): Promise<ProductPageResponse> {
  const params = new URLSearchParams();

  params.set("page", String(filters.page));
  params.set("size", String(filters.size));

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.categoryId !== undefined) {
    params.set("categoryId", String(filters.categoryId));
  }

  if (filters.sellingType) {
    params.set("sellingType", filters.sellingType);
  }

  if (filters.isAvailable !== undefined) {
    params.set("isAvailable", String(filters.isAvailable));
  }

  if (filters.isActive !== undefined) {
    params.set("isActive", String(filters.isActive));
  }

  return request<ProductPageResponse>(
    `${API_URL}?${params.toString()}`
  );
}

export async function getProductById(
  id: number
): Promise<Product> {
  return request<Product>(`${API_URL}/${id}`);
}

export async function createProduct(
  data: ProductFormData
): Promise<Product> {
  return request<Product>(API_URL, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function uploadProductImage(
  file: File
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/admin/product-images", {
    method: "POST",
    body: formData,
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to upload product image.");
  }

  if (typeof data.imageUrl !== "string" || !data.imageUrl) {
    throw new Error("Image URL was not returned by the upload service.");
  }

  return data.imageUrl;
}

export async function updateProduct(
  id: number,
  data: ProductFormData
): Promise<Product> {
  return request<Product>(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function updateProductStatus(
  id: number,
  data: ProductStatusUpdateRequest
): Promise<Product> {
  return request<Product>(`${API_URL}/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function updateProductAvailability(
  id: number,
  data: ProductAvailabilityUpdateRequest
): Promise<Product> {
  return request<Product>(`${API_URL}/${id}/availability`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteProduct(
  id: number
): Promise<void> {
  return request<void>(`${API_URL}/${id}`, {
    method: "DELETE",
  });
}