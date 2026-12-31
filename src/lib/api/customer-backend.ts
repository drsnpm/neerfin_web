import { NextRequest } from "next/server";
import { proxyAuthenticatedRequest } from "./auth-session";

export async function customerBackend(
  request: NextRequest,
  endpoint: string,
  allowAnonymous = false
) {
  return proxyAuthenticatedRequest(
    request,
    endpoint,
    "customer",
    "Please sign in to continue.",
    allowAnonymous
  );
}