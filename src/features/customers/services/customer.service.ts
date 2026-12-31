
import {
  Customer,
  CustomerPageResponse,
  CustomerRequest,
  CustomerSearchParams,
  CustomerStatusRequest,
} from "../types/customer.types";

const API_URL = "/api/admin/customers";

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Something went wrong."
    );
  }

  return data as T;
}

function normalizeMobileNumber(value: string): string {
  const cleaned = value.replace(/[\s()-]/g, "");

  if (/^\d{10}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }

  if (/^91\d{10}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  return cleaned;
}

export async function getCustomers(
  params: CustomerSearchParams = {}
): Promise<CustomerPageResponse> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 0));
  query.set("size", String(params.size ?? 10));
  query.set("sortBy", params.sortBy ?? "name");
  query.set("direction", params.direction ?? "asc");

  if (params.name?.trim()) {
    query.set("name", params.name.trim());
  }

  if (params.mobileNumber?.trim()) {
    query.set(
      "mobileNumber",
      normalizeMobileNumber(params.mobileNumber)
    );
  }

  if (params.active !== undefined) {
    query.set("active", String(params.active));
  }

  const response = await fetch(`${API_URL}?${query.toString()}`, {
    method: "GET",
    cache: "no-store",
  });

  return handleResponse<CustomerPageResponse>(response);
}

export async function getCustomerById(
  userId: number
): Promise<Customer> {
  const response = await fetch(`${API_URL}/${userId}`, {
    method: "GET",
    cache: "no-store",
  });

  return handleResponse<Customer>(response);
}

export async function createCustomer(
  request: CustomerRequest
): Promise<Customer> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...request,
      mobileNumber: normalizeMobileNumber(request.mobileNumber),
    }),
  });

  return handleResponse<Customer>(response);
}

export async function updateCustomer(
  userId: number,
  request: CustomerRequest
): Promise<Customer> {
  const response = await fetch(`${API_URL}/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...request,
      mobileNumber: normalizeMobileNumber(request.mobileNumber),
    }),
  });

  return handleResponse<Customer>(response);
}

export async function updateCustomerStatus(
  userId: number,
  request: CustomerStatusRequest
): Promise<Customer> {
  const response = await fetch(`${API_URL}/${userId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return handleResponse<Customer>(response);
}
