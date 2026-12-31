
import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  return proxyAdminRequest(
    request,
    `/api/admin/customers/${encodeURIComponent(id)}`
  );
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  return proxyAdminRequest(
    request,
    `/api/admin/customers/${encodeURIComponent(id)}`
  );
}
