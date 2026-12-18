import { NextResponse } from "next/server";

import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";
import type { KycStatus } from "@/types/kyc";

// GET /api/kyc/status
// Polled by the verify page while a provider session is open, to notice
// when the user finishes (e.g. on their phone). Per user: never cached
export async function GET() {
  try {
    const res = await api.get<{ data: KycStatus }>("/v1/kyc/status", {
      cache: "no-store",
      skipAuthRedirect: true,
    });
    return NextResponse.json(res.data, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
