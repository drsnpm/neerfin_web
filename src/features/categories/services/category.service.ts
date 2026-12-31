
import {
  Category,
  CategoryCreateRequest,
  CategoryPage,
  CategoryUpdateRequest,
} from "../types/category.types";

async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await response.text();

  let data: unknown = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data as T;
}

export const categoryService = {
  getPage(page: number, size: number, search: string): Promise<CategoryPage> {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    return apiRequest<CategoryPage>(`/api/admin/categories?${params}`);
  },

  // Get one category
  async getById(id: number): Promise<Category> {
    return apiRequest<Category>(
      `/api/admin/categories/${id}`
    );
  },

  // Add category
  async create(
    request: CategoryCreateRequest
  ): Promise<Category> {
    const name = request.name.trim().replace(/\s+/g, " ");

    if (!name) {
      throw new Error("Category name is required");
    }

    // Create category
    const created = await apiRequest<Category>(
      "/api/admin/categories",
      {
        method: "POST",
        body: JSON.stringify({ name }),
      }
    );

    // Set availability separately using the existing PATCH endpoint.
    if (created.isActive !== request.isActive) {
      return this.updateStatus(created.id, request.isActive);
    }

    return created;
  },

  // Update category name and availability
  async update(
    id: number,
    request: CategoryUpdateRequest
  ): Promise<Category> {
    const name = request.name.trim().replace(/\s+/g, " ");

    if (!name) {
      throw new Error("Category name is required");
    }

    // Update name
    const updated = await apiRequest<Category>(
      `/api/admin/categories/${id}`,
      {
        method: "PUT",
        body: JSON.stringify({ name }),
      }
    );

    // Update availability
    if (updated.isActive !== request.isActive) {
      return this.updateStatus(id, request.isActive);
    }

    return updated;
  },

  // Update availability separately
  async updateStatus(
    id: number,
    isActive: boolean
  ): Promise<Category> {
    return apiRequest<Category>(
      `/api/admin/categories/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }
    );
  },

  // Delete category
  async delete(id: number): Promise<void> {
    await apiRequest<void>(
      `/api/admin/categories/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
