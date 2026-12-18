import { NextResponse, type NextRequest } from "next/server";

import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";

// GET /api/invoices/{id}/pdf
// The API wants the bearer token, which only the server holds, so the
// browser downloads the invoice through here. Per user: never cached
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/invoices/[id]/pdf">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ message: "Not found" }, { status: 404 });

  try {
    const file = await api.get(`/v1/my/invoices/${id}/pdf`, {
      responseType: "stream",
      cache: "no-store",
      skipAuthRedirect: true,
      headers: { Accept: "application/pdf" },
    });
    return new Response(file.data, {
      headers: {
        "Content-Type": file.contentType ?? "application/pdf",
        // An ASCII name, plus the API's own (maybe Arabic) one, encoded
        "Content-Disposition": `attachment; filename="invoice-${id}.pdf"; filename*=UTF-8''${encodeURIComponent(file.filename ?? `invoice-${id}.pdf`)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
