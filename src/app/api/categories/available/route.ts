import { NextResponse } from "next/server";

export async function GET() {
  const backend = process.env.SPRING_BOOT_API_URL;

  if (!backend) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      new URL("/api/categories/available", backend),
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      }
    );
    const body = await response.text();

    return new NextResponse(body || null, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") || "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the server." },
      { status: 502 }
    );
  }
}
