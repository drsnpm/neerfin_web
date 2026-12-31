
import {
  CuttingType,
  CuttingTypePage,
  CuttingTypeRequest,
  CuttingTypeFormData,
} from "../types/cutting-type.types";

const API_URL = "/api/admin/cutting-types";

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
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
      typeof data === "object" && data !== null
        ? "message" in data
          ? String(data.message)
          : "detail" in data
            ? String(data.detail)
            : `Request failed (${response.status})`
        : typeof data === "string"
          ? data
          : `Request failed (${response.status})`;

    throw new Error(message);
  }

  return data as T;
}

export const cuttingTypeService = {
  getPage(
    page: number,
    size: number,
    search: string
  ): Promise<CuttingTypePage> {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    return request<CuttingTypePage>(`${API_URL}?${params}`);
  },

  getById(id: number): Promise<CuttingType> {
    return request<CuttingType>(`${API_URL}/${id}`);
  },

  create(data: CuttingTypeFormData): Promise<CuttingType> {
    const payload: CuttingTypeRequest = {
      name: data.name.trim(),
      isActive: data.isActive,
    };

    return request<CuttingType>(API_URL, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(
    id: number,
    data: CuttingTypeFormData
  ): Promise<CuttingType> {
    const payload: CuttingTypeRequest = {
      name: data.name.trim(),
      isActive: data.isActive,
    };

    return request<CuttingType>(`${API_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  updateStatus(
    id: number,
    isActive: boolean
  ): Promise<CuttingType> {
    return request<CuttingType>(`${API_URL}/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
  },

  delete(id: number): Promise<void> {
    return request<void>(`${API_URL}/${id}`, {
      method: "DELETE",
    });
  },
};
