import { NextRequest } from "next/server";
import { proxyAuthenticatedRequest } from "@/lib/api/auth-session";

export async function GET(request: NextRequest) {
  return proxyAuthenticatedRequest(
    request,
    "/api/admin/me",
    "admin",
    "Admin login required."
  );
}