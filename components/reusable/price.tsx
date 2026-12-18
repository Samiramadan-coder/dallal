"use client";

import { cn } from "@/lib/utils";
import { useCurrency } from "@/hook/use-currency";
import { convert, roundApprox } from "@/lib/currency";

// An amount in its listing country's currency. With `approx`, signed-in
// users from another country also see it in their own currency underneath
// ("≈ 1,950 د.إ"). Usable from Server Components too
export default function Price({
  value,
  currency,
  approx = false,
  digits,
  className,
  approxClassName,
}: {
  value: number;
  // Currency `value` is in; defaults to the browse country's
  currency?: string;
  approx?: boolean;
  digits?: number;
  className?: string;
  approxClassName?: string;
}) {
  const { currency: browse, userCurrency, format } = useCurrency();

  const code = currency ?? browse;

  const inUserCurrency =
    approx && userCurrency && userCurrency !== code
      ? convert(value, code, userCurrency)
      : null;

  return (
    <>
      <span className={className}>{format(value, code, digits)}</span>
      {inUserCurrency !== null && (
        <span
          className={cn(
            "block text-[0.7em] font-normal opacity-70",
            approxClassName,
          )}
        >
          ≈ {format(roundApprox(inUserCurrency), userCurrency!, 0)}
        </span>
      )}
    </>
  );
}
