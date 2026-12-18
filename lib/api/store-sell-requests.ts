import "server-only";

import { unstable_rethrow } from "next/navigation";

import { actingAs } from "@/lib/active-store";
import type { SellInbox, SellInboxRequest } from "@/types/sell-request";

import { api } from "./client";
import { NotFoundError } from "./errors";

// The sell requests sent to the managed store. Per store, never cached

// The inbox filters. Not in the API docs yet: sent so the backend can read them
export type InboxQuery = {
  page?: number;
  category?: string;
  karat?: string;
  weight_min?: number;
  weight_max?: number;
};

export async function getStoreInbox(storeId: number, query: InboxQuery = {}): Promise<SellInbox | null> {
  try {
    const res = await api.get<{ data: SellInbox }>(`/v1/my/stores/${storeId}/sell-requests`, {
      headers: actingAs(storeId),
      query,
      cache: "no-store",
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[store-sell-requests] failed to load the inbox", error);
    return null;
  }
}

// Marks the request seen. null = not sent to the store (or not yet its time);
// undefined = couldn't be loaded
export async function getStoreSellRequest(
  storeId: number,
  id: number,
): Promise<SellInboxRequest | null | undefined> {
  try {
    const res = await api.get<{ data: SellInboxRequest }>(`/v1/my/stores/${storeId}/sell-requests/${id}`, {
      headers: actingAs(storeId),
      cache: "no-store",
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof NotFoundError) return null;
    console.error(`[store-sell-requests] failed to load request ${id}`, error);
    return undefined;
  }
}
