import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import type { InvoicesPage, MyBilling, StoreSubscription } from "@/types/billing";

import { api } from "./client";

// Per user, so never cached across requests. Each returns null when the API
// has nothing or fails, and the page leaves that section out
async function load<T>(path: string, query?: Record<string, number>): Promise<T | null> {
  try {
    const res = await api.get<{ data: T | null }>(path, { query, cache: "no-store" });
    return res.data ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`failed to load ${path}`, error);
    return null;
  }
}

// The store's plan and its status
export const getMySubscription = cache((storeId: number) =>
  load<StoreSubscription>(`/v1/my/stores/${storeId}/subscription`),
);

// The saved cards (the stores' plans are read per store above)
export const getMyBilling = cache(() => load<MyBilling>("/v1/my/billing"));

export const getMyInvoices = cache((page: number) =>
  load<InvoicesPage>("/v1/my/invoices", { page }),
);
