import type {
  CustomerAuthResponse,
  OtpResponse,
} from "../types/customer.types";

export async function sendCustomerOtp(
  mobileNumber: string
): Promise<OtpResponse> {
  const response = await fetch(
    "/api/auth/customer/send-otp",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobileNumber: `+91${mobileNumber}` }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to send OTP.");
  }

  return data;
}

export async function verifyCustomerOtp(
  mobileNumber: string,
  otp: string
): Promise<CustomerAuthResponse> {
  const response = await fetch(
    "/api/auth/customer/verify-otp",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mobileNumber: `+91${mobileNumber}`,
        otp,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "OTP verification failed.");
  }

  return data;
}

export async function logoutCustomer() {
  const response = await fetch(
    "/api/auth/customer/logout",
    { method: "POST" }
  );

  if (!response.ok) {
    throw new Error("Unable to log out.");
  }
}