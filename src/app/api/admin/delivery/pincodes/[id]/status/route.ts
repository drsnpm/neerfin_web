import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-proxy";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  if (!/^[1-9][0-9]*$/.test(id)) {
    return Response.json({ message: "Invalid PIN code record ID." }, { status: 400 });
  }
  return proxyAdminRequest(
    request,
    `/api/admin/delivery/pincodes/${id}/status`,
  );
}
