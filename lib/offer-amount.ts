// An offer on several pieces: the amount is the total for all of them
// (DH-164). Shown as "2 × 350 AED = 700 AED". Usable on the server and in
// the browser

import type { Money } from "@/types/catalog";

// next-intl's translator for "OfferAmount"
type Translate = (key: "units", values: { count: number; unit: string; total: string }) => string;

// The price of one piece: the API's unit_amount, else the total split evenly
export function unitPrice(total: Money, quantity: number, unit: Money | null | undefined, locale: string): string {
  if (unit) return unit.formatted;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: total.currency,
    maximumFractionDigits: 2,
  }).format(total.amount / quantity);
}

// null for one piece: the amount says it all
export function unitsText(
  t: Translate,
  locale: string,
  { amount, quantity, unit }: { amount: Money; quantity: number; unit?: Money | null },
): string | null {
  if (!(quantity > 1)) return null;
  return t("units", { count: quantity, unit: unitPrice(amount, quantity, unit, locale), total: amount.formatted });
}
