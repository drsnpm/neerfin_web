import type {
  DeliveryPincode,
  DeliveryPincodeInput,
  DeliveryPincodePage,
  DeliveryPincodeQuery,
} from "../types/delivery-pincode.types";

async function readJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      data?.message || data?.detail || `Request failed (${response.status})`,
    );
  }
  return data as T;
}

export async function getDeliveryPincodes(
  query: DeliveryPincodeQuery = {},
): Promise<DeliveryPincodePage> {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.activeOnly !== undefined && query.activeOnly !== "all") {
    params.set("activeOnly", String(query.activeOnly));
  }
  params.set("page", String(query.page ?? 0));
  params.set("size", String(query.size ?? 10));

  const response = await fetch(`/api/admin/delivery/pincodes?${params}`, {
    method: "GET",
    cache: "no-store",
  });
  return readJson<DeliveryPincodePage>(response);
}

export async function getDeliveryPincode(id: number): Promise<DeliveryPincode> {
  const response = await fetch(`/api/admin/delivery/pincodes/${id}`, {
    method: "GET",
    cache: "no-store",
  });
  return readJson<DeliveryPincode>(response);
}

export async function createDeliveryPincode(
  input: DeliveryPincodeInput,
): Promise<DeliveryPincode> {
  const response = await fetch("/api/admin/delivery/pincodes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson<DeliveryPincode>(response);
}

export async function updateDeliveryPincode(
  id: number,
  input: DeliveryPincodeInput,
): Promise<DeliveryPincode> {
  const response = await fetch(`/api/admin/delivery/pincodes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson<DeliveryPincode>(response);
}

export async function updateDeliveryPincodeStatus(
  id: number,
  isActive: boolean,
): Promise<DeliveryPincode> {
  const response = await fetch(`/api/admin/delivery/pincodes/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isActive }),
  });
  return readJson<DeliveryPincode>(response);
}
