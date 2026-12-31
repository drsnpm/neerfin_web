
export interface Customer {
  userId: number;
  name: string;
  mobileNumber: string;
  role: string;
  active: boolean;
  createdAt: string;
}

export interface CustomerPageResponse {
  customers: Customer[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface CustomerRequest {
  name: string;
  mobileNumber: string;
}

export interface CustomerStatusRequest {
  active: boolean;
}

export interface CustomerSearchParams {
  name?: string;
  mobileNumber?: string;
  active?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: "asc" | "desc";
}
