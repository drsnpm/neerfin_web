import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-proxy";

export async function GET(request: NextRequest) {
  const search = new URL(request.url).search;
  return proxyAdminRequest(request, `/api/admin/reviews${search}`);
}
