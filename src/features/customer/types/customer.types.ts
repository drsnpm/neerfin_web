export interface Customer {
  userId: number;
  name: string;
  mobileNumber: string;
  active?: boolean;
}

export interface CustomerAddress {
  id: number;
  label?: string;
  fullAddress: string;
  city: string;
  postalCode: string;
  receiverName: string;
  receiverMobile: string;
  latitude: number | null;
  longitude: number | null;
  defaultAddress: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressRequest {
  fullAddress: string;
  city: string;
  postalCode: string;
  receiverName: string;
  receiverMobile: string;
  latitude: number | null;
  longitude: number | null;
}

export interface DeliveryCheck {
  postalCode: string;
  available: boolean;
  message: string;
  areaName?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
}

export interface CustomerAuthResponse {
  success: boolean;
  message: string;
  accessToken?: string;
  tokenType?: string;
  expiresIn?: number;
  customer: Customer;
}

export interface OtpResponse {
  success: boolean;
  message: string;
  expiresAt: string;
  developmentOtp?: string | null;
}