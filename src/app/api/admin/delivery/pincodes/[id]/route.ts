import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-proxy";

type Context = { params: Promise<{ id: string }> };

async function backendPath(context: Context) {
  const { id } = await context.params;
  if (!/^[1-9][0-9]*$/.test(id)) return null;
  return `/api/admin/delivery/pincodes/${id}`;
}

export async function GET(request: NextRequest, context: Context) {
  const path = await backendPath(context);
  if (!path) {
    return Response.json({ message: "Invalid PIN code record ID." }, { status: 400 });
  }
  return proxyAdminRequest(request, path);
}

export async function PUT(request: NextRequest, context: Context) {
  const path = await backendPath(context);
  if (!path) {
    return Response.json({ message: "Invalid PIN code record ID." }, { status: 400 });
  }
  return proxyAdminRequest(request, path);
}
