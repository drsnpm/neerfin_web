import { NextRequest } from "next/server";
import { proxyAuthenticatedRequest } from "./auth-session";

export async function proxyAdminRequest(
  request: NextRequest,
  backendPath: string
) {
  return proxyAuthenticatedRequest(
    request,
    backendPath,
    "admin",
    "Admin authentication required."
  );
}
