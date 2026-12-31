import { NextRequest } from "next/server";
import { handleVerifyOtp } from "@/lib/api/auth-route";

export async function POST(request: NextRequest) {
  return handleVerifyOtp(request, "admin");
}