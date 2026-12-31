
import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

export async function GET(request: NextRequest) {
  return proxyAdminRequest(
    request,
    "/api/admin/categories"
  );
}

export async function POST(request: NextRequest) {
  return proxyAdminRequest(
    request,
    "/api/admin/categories"
  );
}
