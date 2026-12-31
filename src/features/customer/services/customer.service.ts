import type {
  Customer,
  CustomerAddress,
  AddressRequest,
  DeliveryCheck,
} from "../types/customer.types";

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`/api/customer/${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong."
    );
  }

  return data as T;
}

export const getCustomerProfile = () =>
  request<Customer>("me");

export const updateCustomerProfile = (name: string) =>
  request<Customer>("me", {
    method: "PUT",
    body: JSON.stringify({ name }),
  });

export const getCustomerAddresses = () =>
  request<CustomerAddress[]>("addresses");

export const addCustomerAddress = (data: AddressRequest) =>
  request<CustomerAddress>("addresses", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCustomerAddress = (
  id: number,
  data: AddressRequest
) =>
  request<CustomerAddress>(`addresses/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCustomerAddress = (id: number) =>
  request<void>(`addresses/${id}`, {
    method: "DELETE",
  });

export const setDefaultCustomerAddress = (id: number) =>
  request<CustomerAddress>(`addresses/${id}/default`, {
    method: "PATCH",
  });

export const checkDelivery = (postalCode: string) =>
  request<DeliveryCheck>(
    `delivery/check?postalCode=${encodeURIComponent(postalCode)}`
  );