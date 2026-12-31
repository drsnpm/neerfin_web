import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getBackendPath(context: RouteContext) {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return null;
  }

  return `/api/admin/products/${id}`;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  const path = await getBackendPath(context);

  if (!path) {
    return Response.json(
      { message: "Invalid product ID." },
      { status: 400 }
    );
  }

  return proxyAdminRequest(request, path);
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  const path = await getBackendPath(context);

  if (!path) {
    return Response.json(
      { message: "Invalid product ID." },
      { status: 400 }
    );
  }

  return proxyAdminRequest(request, path);
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const path = await getBackendPath(context);

  if (!path) {
    return Response.json(
      { message: "Invalid product ID." },
      { status: 400 }
    );
  }

  return proxyAdminRequest(request, path);
}