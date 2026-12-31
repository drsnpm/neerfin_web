import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const backend = process.env.SPRING_BOOT_API_URL;

  if (!backend) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const url = new URL("/api/products", backend);
    url.search = new URL(request.url).search;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const body = await response.text();

    return new NextResponse(body || null, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") ||
          "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the server." },
      { status: 502 }
    );
  }
}