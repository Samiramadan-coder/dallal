"use server";

import { refresh } from "next/cache";

import { api } from "@/lib/api/client";
import { runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import type {
  PortfolioItemFormData,
  PortfolioItemPayload,
} from "@/types/portfolio";

type MessageResponse = { message: string | null };

// Action arguments come from the client: rebuild the body field by field.
// Empty optional fields are left out when adding, and sent as null when
// editing (PUT only changes the fields it gets, so null is what clears one)
function toPayload(
  countryCode: string,
  values: PortfolioItemFormData,
  empty: "omit" | "null",
): PortfolioItemPayload {
  const optional = <V,>(key: string, value: V | "") =>
    value !== ""
      ? { [key]: value }
      : empty === "null"
        ? { [key]: null }
        : {};
  const name = String(values.name ?? "").trim();
  const price = String(values.purchase_price ?? "").trim();
  const date = String(values.purchase_date ?? "").trim();

  return {
    country: String(countryCode)
      .replace(/[^a-z]/gi, "")
      .toUpperCase(),
    type: values.type,
    karat: String(values.karat),
    weight: Number(values.weight),
    unit: values.unit,
    ...optional("name", name),
    ...optional("purchase_price", price && Number(price)),
    ...optional("purchase_date", date),
  };
}

// Item ids come from the client too: only a positive integer reaches the URL
function itemPath(id: number) {
  const safe = Number(id);
  if (!Number.isInteger(safe) || safe <= 0) throw new Error("Invalid item id");
  return `/v1/me/portfolio/${safe}`;
}

// Add a piece to the signed-in user's gold portfolio, priced in the browse
// country's currency
export async function addPortfolioItem(
  countryCode: string,
  values: PortfolioItemFormData,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<MessageResponse>(
      "/v1/me/portfolio",
      toPayload(countryCode, values, "omit"),
    );
    // Re-renders the portfolio page with the new piece
    refresh();
    return { message: res.message };
  });
}

// Edit a piece. `countryCode` is the piece's own country, so editing it
// while browsing another country doesn't move it to that currency
export async function updatePortfolioItem(
  id: number,
  countryCode: string,
  values: PortfolioItemFormData,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.put<MessageResponse>(
      itemPath(id),
      toPayload(countryCode, values, "null"),
    );
    refresh();
    return { message: res.message };
  });
}

export async function deletePortfolioItem(
  id: number,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    const res = await api.delete<MessageResponse>(itemPath(id));
    refresh();
    return { message: res.message };
  });
}
