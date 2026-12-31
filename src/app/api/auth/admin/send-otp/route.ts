import { NextRequest } from "next/server";
import { handleSendOtp } from "@/lib/api/auth-route";

export async function POST(request: NextRequest) {
  return handleSendOtp(request, "admin");
}