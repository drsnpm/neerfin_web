
import {
  ProductPageResponse,
  StockTransaction,
  StockUpdateRequest,
} from "../types/inventory.types";

const PRODUCT_API = "/api/admin/products";

export async function getInventoryProducts(
  page: number,
  size: number,
  search: string
): Promise<ProductPageResponse> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(`${PRODUCT_API}?${params}`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to load products.");
  }

  return response.json();
}

export async function updateProductStock(
  productId: number,
  request: StockUpdateRequest
): Promise<StockTransaction> {
  const response = await fetch(
    `${PRODUCT_API}/${productId}/inventory`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update product stock."
    );
  }

  return data;
}

export async function getProductStockHistory(
  productId: number
): Promise<StockTransaction[]> {
  const response = await fetch(
    `${PRODUCT_API}/${productId}/inventory`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to load stock history.");
  }

  return response.json();
}
