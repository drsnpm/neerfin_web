
import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

function getCategoryId(request: NextRequest) {
  const segments = new URL(request.url).pathname.split("/");
  return segments[segments.length - 1];
}

export async function GET(request: NextRequest) {
  const id = getCategoryId(request);

  return proxyAdminRequest(
    request,
    `/api/admin/categories/${encodeURIComponent(id)}`
  );
}

export async function PUT(request: NextRequest) {
  const id = getCategoryId(request);

  return proxyAdminRequest(
    request,
    `/api/admin/categories/${encodeURIComponent(id)}`
  );
}

export async function DELETE(request: NextRequest) {
  const id = getCategoryId(request);

  return proxyAdminRequest(
    request,
    `/api/admin/categories/${encodeURIComponent(id)}`
  );
}
