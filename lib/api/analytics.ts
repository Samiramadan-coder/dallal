import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { actingAs } from "@/lib/active-store";
import type {
  AnalyticsRange,
  ContactEvent,
  SalesReport,
  StoreAnalytics,
} from "@/types/analytics";

import { api } from "./client";
import { UnauthorizedError } from "./errors";

// Per user, so never cached across requests. null = the call failed (the
// page shows an error for that part)
async function load<T>(path: string, storeId: number, range: AnalyticsRange): Promise<T | null> {
  try {
    const res = await api.get<{ data: T | null }>(path, {
      query: { range },
      cache: "no-store",
      headers: actingAs(storeId),
    });
    return res.data ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[analytics] failed to load ${path}`, error);
    return null;
  }
}

export const getStoreAnalytics = cache((storeId: number, range: AnalyticsRange) =>
  load<StoreAnalytics>(`/v1/my/stores/${storeId}/analytics`, storeId, range),
);

export const getSalesReport = cache((storeId: number, range: AnalyticsRange) =>
  load<SalesReport>(`/v1/my/stores/${storeId}/sales-report`, storeId, range),
);

// Open to guests: a signed-in user's token is sent when it still works
export async function sendContactEvents(events: ContactEvent[]) {
  const send = (auth: boolean) =>
    api.post("/v1/analytics/events", { events }, {
      auth,
      skipAuthRedirect: true,
      cache: "no-store",
      locale: "en",
    });
  try {
    await send(true);
  } catch (error) {
    if (!(error instanceof UnauthorizedError)) throw error;
    await send(false);
  }
}
