import { type NextRequest } from "next/server";

import { actingAs } from "@/lib/active-store";
import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";
import { requireStore } from "@/lib/store-session";
import { ANALYTICS_RANGES, DEFAULT_RANGE, EXPORT_FORMATS, EXPORT_REPORTS } from "@/types/analytics";
import { STORE_EDITORS } from "@/types/my-store";

function pick<T extends string>(list: readonly T[], value: string | null, fallback: T): T {
  return list.find((item) => item === value) ?? fallback;
}

// GET /api/analytics/export?range=30d&report=analytics|sales&format=xlsx|csv
// The managed store's analytics file (Diamond VIP; 422 plan_limit
// otherwise). The API wants the bearer token, which only the server holds,
// so the browser downloads it through here. Per user: never cached
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const range = pick(ANALYTICS_RANGES, params.get("range"), DEFAULT_RANGE);
  const report = pick(EXPORT_REPORTS, params.get("report"), "analytics");
  const format = pick(EXPORT_FORMATS, params.get("format"), "xlsx");

  try {
    const { store } = await requireStore(STORE_EDITORS);
    const file = await api.get(`/v1/my/stores/${store.id}/analytics/export`, {
      responseType: "stream",
      cache: "no-store",
      skipAuthRedirect: true,
      timeout: 60_000,
      query: { range, report, format },
      headers: { ...actingAs(store.id), Accept: "*/*" },
    });
    const name = `${report}-${range}.${format}`;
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
