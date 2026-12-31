import { NextRequest, NextResponse } from "next/server";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const token = request.cookies.get("neerfin_admin_token")?.value;
  if (!token) {
    return NextResponse.json(
      { message: "Admin authentication required." },
      { status: 401 }
    );
  }

  const backend = process.env.SPRING_BOOT_API_URL;
  if (!backend) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { message: "Choose an image to upload." },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { message: "Product images cannot exceed 10 MB." },
        { status: 413 }
      );
    }

    const upload = new FormData();
    upload.append("file", file, file.name);

    const response = await fetch(
      `${backend.replace(/\/+$/, "")}/api/admin/product-images`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: upload,
        cache: "no-store",
      }
    );

    const responseBody = await response.text();
    return new NextResponse(responseBody || null, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to upload product image." },
      { status: 502 }
    );
  }
}
