
import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

export async function PATCH(request: NextRequest) {
  const segments = new URL(request.url).pathname.split("/");
  const id = segments[segments.length - 2];

  return proxyAdminRequest(
    request,
    `/api/admin/categories/${encodeURIComponent(id)}/status`
  );
}
