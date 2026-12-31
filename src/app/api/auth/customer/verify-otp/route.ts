import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookies,
  getRefreshCookie,
} from "@/lib/api/auth-session";

export async function POST(request: NextRequest) {
  const backend = process.env.SPRING_BOOT_API_URL;

  if (!backend) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(
      `${backend}/api/auth/customer/verify-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    if (!data.accessToken) {
      return NextResponse.json(
        { message: "Authentication token was not returned." },
        { status: 502 }
      );
    }

    const refreshCookie = getRefreshCookie(response, "customer");
    if (!refreshCookie) {
      return NextResponse.json(
        { message: "Refresh token was not returned by the authentication server." },
        { status: 502 }
      );
    }

    const result = NextResponse.json({
      success: data.success,
      message: data.message,
      customer: data.customer,
    });

    attachSessionCookies(
      result,
      "customer",
      data.accessToken,
      data.expiresIn,
      refreshCookie.value,
      refreshCookie.maxAge
    );

    return result;
  } catch {
    return NextResponse.json(
      { message: "Unable to verify OTP." },
      { status: 502 }
    );
  }
}
