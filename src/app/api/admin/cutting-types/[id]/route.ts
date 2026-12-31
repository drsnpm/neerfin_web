
import { NextRequest } from "next/server";
import { proxyAdminRequest } from "@/lib/api/admin-backend";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isValidId(id: string): boolean {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  if (!isValidId(id)) {
    return Response.json(
      { message: "Invalid cutting type ID" },
      { status: 400 }
    );
  }

  return proxyAdminRequest(
    request,
    `/api/admin/cutting-types/${id}`
  );
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  if (!isValidId(id)) {
    return Response.json(
      { message: "Invalid cutting type ID" },
      { status: 400 }
    );
  }

  return proxyAdminRequest(
    request,
    `/api/admin/cutting-types/${id}`
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const { id } = await context.params;

  if (!isValidId(id)) {
    return Response.json(
      { message: "Invalid cutting type ID" },
      { status: 400 }
    );
  }

  return proxyAdminRequest(
    request,
    `/api/admin/cutting-types/${id}`
  );
}
