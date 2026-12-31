import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookies,
  logoutBackendSession,
} from "@/lib/api/auth-session";

export async function POST(request: NextRequest) {
  try {
    const backendResponse = await logoutBackendSession(request, "admin");

    if (backendResponse && !backendResponse.ok) {
      return NextResponse.json(
        { message: "Unable to invalidate the admin session." },
        { status: backendResponse.status }
      );
    }

    const response = NextResponse.json(
      { message: "Admin logged out successfully." },
      { status: 200 }
    );
    clearSessionCookies(response, "admin");
    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the authentication server." },
      { status: 502 }
    );
  }

}