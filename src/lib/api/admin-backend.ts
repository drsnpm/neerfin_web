
import { NextRequest, NextResponse } from "next/server";

export async function proxyAdminRequest(
  request: NextRequest,
  backendPath: string
) {
  const token = request.cookies.get(
    "neerfin_admin_token"
  )?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Admin authentication required." },
      { status: 401 }
    );
  }

  const backendUrl = process.env.SPRING_BOOT_API_URL;

  if (!backendUrl) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  const baseUrl = backendUrl.replace(/\/+$/, "");
  const queryString = new URL(request.url).search;

  const method = request.method.toUpperCase();

  const headers: HeadersInit = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  const options: RequestInit = {
    method,
    headers,
    cache: "no-store",
  };

  if (method !== "GET" && method !== "HEAD") {
    headers["Content-Type"] = "application/json";
    options.body = await request.text();
  }

  try {
    const response = await fetch(
      `${baseUrl}${backendPath}${queryString}`,
      options
    );

    const responseText = await response.text();

    return new NextResponse(
      responseText || null,
      {
        status: response.status,
        headers: {
          "Content-Type":
            response.headers.get("content-type") ??
            "application/json",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        message: "Unable to connect to Spring Boot backend.",
      },
      { status: 502 }
    );
  }
}
