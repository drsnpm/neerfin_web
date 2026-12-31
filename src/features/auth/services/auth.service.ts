import type {
  AuthRole,
  SendOtpRequest,
  VerifyOtpRequest,
  ApiResponse,
} from "../types/auth.types";

async function post(
  endpoint: string,
  body: SendOtpRequest | VerifyOtpRequest
): Promise<ApiResponse> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export const authService = {
  sendOtp(role: AuthRole, data: SendOtpRequest) {
    return post(`/api/auth/${role}/send-otp`, data);
  },

  verifyOtp(role: AuthRole, data: VerifyOtpRequest) {
    return post(`/api/auth/${role}/verify-otp`, data);
  },
};