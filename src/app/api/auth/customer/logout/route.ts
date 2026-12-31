import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookies,
  logoutBackendSession,
} from "@/lib/api/auth-session";

export async function POST(request: NextRequest) {
  try {
    const backendResponse = await logoutBackendSession(request, "customer");

    if (backendResponse && !backendResponse.ok) {
      return NextResponse.json(
        { message: "Unable to invalidate the customer session." },
        { status: backendResponse.status }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });
    clearSessionCookies(response, "customer");
    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the authentication server." },
      { status: 502 }
    );
  }
}