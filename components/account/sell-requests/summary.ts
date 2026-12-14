// How a sell request is named and timed in the list and on its page

import type { SellRequestBase } from "@/types/sell-request";

// "22K · Necklaces · 38.4 g", "Omega · De Ville": what tells pieces apart,
// from whichever details the category has
export function sellRequestTitle(request: SellRequestBase): string {
  const label = (...keys: string[]) =>
    keys.map((key) => request.details.find((detail) => detail.key === key)?.value_label).find(Boolean);

  const parts = [
    label("karat", "purity", "metal"),
    request.type_name,
    label("brand"),
    label("model"),
    label("gross_weight", "weight", "net_gold_weight", "carat", "carat_weight"),
  ].filter(Boolean);

  return parts.length ? parts.join(" · ") : request.category_name;
}

// Whole days and hours until the request closes; null when it isn't open
export function timeLeft(request: SellRequestBase): { days: number; hours: number } | null {
  if (request.status !== "open" || !request.expires_at) return null;
  const hours = Math.floor((new Date(request.expires_at).getTime() - Date.now()) / 3_600_000);
  return hours >= 0 ? { days: Math.floor(hours / 24), hours: hours % 24 } : null;
}
