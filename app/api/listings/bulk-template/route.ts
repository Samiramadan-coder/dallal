import { NextResponse, type NextRequest } from "next/server";

import { actingAs } from "@/lib/active-store";
import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";

const FORMATS = { xlsx: "xlsx", csv: "csv" } as const;

// GET /api/listings/bulk-template?category=gold_jewellery&format=xlsx|csv
// The managed store's bulk-upload template for a category (DH-62). The API
// wants the bearer token, which only the server holds, so the browser
// downloads it through here. Per user: never cached
export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") ?? "";
  const format = req.nextUrl.searchParams.get("format") === "csv" ? FORMATS.csv : FORMATS.xlsx;
  if (!/^[a-z0-9_]+$/.test(category)) {
    return NextResponse.json({ message: "Unknown category" }, { status: 400 });
  }

  try {
    const { store } = await requireStore(STORE_EDITORS);
    const file = await api.get(`/v1/my/stores/${store.id}/bulk-template`, {
      responseType: "stream",
      cache: "no-store",
      skipAuthRedirect: true,
      // Generating a 5,000-row-ready sheet can take a moment
      timeout: 60_000,
      query: { category, format },
      headers: { ...actingAs(store.id), Accept: "*/*" },
    });
    const name = `listings-${category}.${format}`;
    return new Response(file.data, {
      headers: {
        "Content-Type": file.contentType ?? "application/octet-stream",
        // An ASCII name, plus the API's own (maybe Arabic) one, encoded
        "Content-Disposition": `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(file.filename ?? name)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
