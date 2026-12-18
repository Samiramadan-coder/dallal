"use client";

import { useCurrency } from "@/hook/use-currency";
import { convert, roundApprox } from "@/lib/currency";
import type { Money } from "@/types/plans";

// The price in the signed-in user's own currency, for a listing from a
// country with another one
export default function ApproxPrice({ price }: { price: Money }) {
  const { userCurrency, format } = useCurrency();
  if (!userCurrency || userCurrency === price.currency) return null;

  const amount = convert(price.amount, price.currency, userCurrency);
  if (amount === null) return null;

  return <p className="mt-1 text-sm text-[#8A8678]">≈ {format(roundApprox(amount), userCurrency, 0)}</p>;
}
