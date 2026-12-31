import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-proxy";
export async function POST(request: NextRequest, context: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await context.params;
  if (!/^\d+$/.test(orderId)) return Response.json({ message: "Invalid order ID." }, { status: 400 });
  return proxyAdminRequest(request, `/api/admin/orders/${orderId}/collect-cod`);
}
