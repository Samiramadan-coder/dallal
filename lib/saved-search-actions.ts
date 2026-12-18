"use server";

import { api } from "@/lib/api/client";
import { getCatalog } from "@/lib/api/catalog";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { getCountryCode } from "@/lib/api/selected-country";
import { toAlertBody } from "@/lib/alert-params";
import { toListingsQuery } from "@/lib/browse-params";
import { toSearchApiQuery } from "@/lib/search-query";
import type { AlertFrequency } from "@/types/saved";

export type SavedSearchInput = {
  name: string;
  // The browse URL's query string: the filters to match
  query: string;
  frequency: AlertFrequency;
};

export type AlertPatch = {
  name?: string;
  frequency?: AlertFrequency;
  is_active?: boolean;
};

// Action arguments come from the client: keep the path segment safe
function alertPath(id: number): string {
  if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid alert");
  return `/v1/alerts/${id}`;
}

// Saves the browse page's search as an alert in the browse country
export async function createAlert({
  name,
  query,
  frequency,
}: SavedSearchInput): Promise<ActionResult> {
  return runAction(async () => {
    const [catalog, country] = await Promise.all([getCatalog(), getCountryCode()]);
    const params = toListingsQuery(
      Object.fromEntries(new URLSearchParams(query)),
    );
    const search = toSearchApiQuery({
      params,
      category: catalog.categories.find((c) => c.key === params.category) ?? null,
      commonFields: catalog.common_fields,
      location: null,
    });

    await api.post("/v1/alerts", {
      ...toAlertBody(search),
      country: country.toUpperCase(),
      name: name.trim(),
      frequency,
    });
  });
}

export async function updateAlert(
  id: number,
  { name, frequency, is_active }: AlertPatch,
): Promise<ActionResult> {
  return runAction(async () => {
    await api.put(alertPath(id), { name: name?.trim(), frequency, is_active });
  });
}

export async function deleteAlert(id: number): Promise<ActionResult> {
  return runAction(async () => {
    await api.delete(alertPath(id));
  });
}
