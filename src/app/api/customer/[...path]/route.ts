import { NextRequest } from "next/server";
import { customerBackend } from "@/lib/api/customer-backend";

type Context = {
  params: Promise<{ path: string[] }>;
};

async function handle(
  request: NextRequest,
  context: Context
) {
  const { path } = await context.params;

  const endpoint =
    `/api/customer/${path.map(encodeURIComponent).join("/")}` +
    new URL(request.url).search;

  const allowAnonymous =
    path.length === 2 &&
    path[0] === "delivery" &&
    path[1] === "check" &&
    request.method === "GET";

  return customerBackend(
    request,
    endpoint,
    allowAnonymous
  );
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;