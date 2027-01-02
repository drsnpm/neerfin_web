import { NextRequest, NextResponse } from "next/server";

type Context = {
  params: Promise<{ productId: string }>;
};

export async function GET(
  request: NextRequest,
  context: Context
) {
  const { productId } = await context.params;
  const backend = process.env.SPRING_BOOT_API_URL;

  if (!backend) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  if (!/^\d+$/.test(productId)) {
    return NextResponse.json(
      { message: "Invalid product ID." },
      { status: 400 }
    );
  }

  try {
    const url = new URL(`/api/products/${productId}/reviews`, backend);
    url.search = new URL(request.url).search;

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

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
