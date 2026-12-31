import { NextRequest, NextResponse } from "next/server";
import { postToBackend } from "./backend";
import {
  attachSessionCookies,
  getRefreshCookie,
} from "./auth-session";
import type { AuthRole } from "@/features/auth/types/auth.types";

function getBackendPath(role: AuthRole) {
  return `/api/auth/${role}`;
}

function validateMobileNumber(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[6-9]\d{9}$/.test(value)
  );
}

async function readResponse(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function handleSendOtp(
  request: NextRequest,
  role: AuthRole
) {
  try {
    const body = await request.json();

    if (!validateMobileNumber(body.mobileNumber)) {
      return NextResponse.json(
        { message: "Enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const mobileNumber = `+91${body.mobileNumber}`;

    const backendResponse = await postToBackend(
      `${getBackendPath(role)}/send-otp`,
      { mobileNumber }
    );

    const data = await readResponse(backendResponse);

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          message: data?.message || "Unable to send OTP.",
        },
        { status: backendResponse.status }
      );
    }

    return NextResponse.json({
      message: data?.message || "OTP sent successfully.",

      // Never expose development OTP in production.
      developmentOtp:
        process.env.NODE_ENV !== "production"
          ? data?.developmentOtp ?? null
          : null,
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the authentication server." },
      { status: 500 }
    );
  }
}

export async function handleVerifyOtp(
  request: NextRequest,
  role: AuthRole
) {
  try {
    const body = await request.json();

    if (
      !validateMobileNumber(body.mobileNumber) ||
      typeof body.otp !== "string" ||
      !/^\d{6}$/.test(body.otp)
    ) {
      return NextResponse.json(
        { message: "Invalid mobile number or OTP." },
        { status: 400 }
      );
    }

    const mobileNumber = `+91${body.mobileNumber}`;

    const backendResponse = await postToBackend(
      `${getBackendPath(role)}/verify-otp`,
      {
        mobileNumber,
        otp: body.otp,
      }
    );

    const data = await readResponse(backendResponse);

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          message: data?.message || "OTP verification failed.",
        },
        { status: backendResponse.status }
      );
    }

    if (
      typeof data?.accessToken !== "string" ||
      !data.accessToken
    ) {
      return NextResponse.json(
        { message: "Invalid authentication response." },
        { status: 502 }
      );
    }

    const refreshCookie = getRefreshCookie(backendResponse, role);
    if (!refreshCookie) {
      return NextResponse.json(
        { message: "Refresh token was not returned by the authentication server." },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      message: data.message || "Login successful.",
    });

    attachSessionCookies(
      response,
      role,
      data.accessToken,
      data.expiresIn,
      refreshCookie.value,
      refreshCookie.maxAge
    );

    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the authentication server." },
      { status: 500 }
    );
  }
}