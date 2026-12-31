import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return Response.json(
      { message: "Invalid product ID." },
      { status: 400 }
    );
  }

  return proxyAdminRequest(
    request,
    `/api/admin/products/${id}/availability`
  );
}