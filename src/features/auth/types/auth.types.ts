export type AuthRole = "admin" | "customer";

export interface SendOtpRequest {
  mobileNumber: string;
}

export interface VerifyOtpRequest {
  mobileNumber: string;
  otp: string;
}

export interface ApiResponse {
  message: string;
  developmentOtp?: string | null;
}

export interface CustomerProfile {
  id: number;
  name: string;
  mobileNumber: string;
  active: boolean;
}