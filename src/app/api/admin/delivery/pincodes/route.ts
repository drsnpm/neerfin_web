import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-proxy";

const BACKEND_PATH = "/api/admin/delivery/pincodes";

export function GET(request: NextRequest) {
  return proxyAdminRequest(request, BACKEND_PATH);
}

export function POST(request: NextRequest) {
  return proxyAdminRequest(request, BACKEND_PATH);
}
