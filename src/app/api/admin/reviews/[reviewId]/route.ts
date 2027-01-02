import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-proxy";

type Context = {
  params: Promise<{ reviewId: string }>;
};

export async function DELETE(request: NextRequest, context: Context) {
  const { reviewId } = await context.params;
  if (!/^\d+$/.test(reviewId)) {
    return NextResponse.json(
      { message: "Invalid review ID." },
      { status: 400 }
    );
  }
  return proxyAdminRequest(request, `/api/admin/reviews/${reviewId}`);
}
