export type DeliveryPincode = {
  id: number;
  postalCode: string;
  areaName: string;
  city: string;
  district: string;
  state: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DeliveryPincodeInput = {
  postalCode: string;
  areaName: string;
  city: string;
  district: string;
  state: string;
};

export type DeliveryPincodePage = {
  pincodes: DeliveryPincode[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
};

export type DeliveryPincodeQuery = {
  search?: string;
  activeOnly?: boolean | "all";
  page?: number;
  size?: number;
};
