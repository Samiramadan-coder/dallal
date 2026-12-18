"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { ActionFailure } from "@/lib/api/errors";
import LimitIndicator from "@/components/market/limit-indicator";
import { alertClass } from "./styles";

export type SubmitFailure = Pick<ActionFailure, "message" | "code" | "details">;

const action = "mt-2 inline-block cursor-pointer font-bold underline";

// Why saving or publishing failed, with the way out the individual market's
// rules suggest
export default function SubmitError({
  failure: { message, code, details },
  onAddCertificate,
}: {
  failure: SubmitFailure;
  onAddCertificate: () => void;
}) {
  const t = useTranslations("ListingForm.problems");

  if (code === "market_limit" && typeof details?.max === "number") {
    const active = typeof details.active === "number" ? details.active : details.max;
    return (
      <div role="alert" className="mt-6 flex flex-col gap-2">
        <p className={alertClass}>{message}</p>
        <LimitIndicator limit={{ active, max: details.max }} />
      </div>
    );
  }

  const suggestion = code === "price_cap" ? details?.suggestion : null;
  const label = typeof details?.suggestion_label === "string" ? details.suggestion_label : null;

  return (
    <div role="alert" className={`${alertClass} mt-6`}>
      <p>{message}</p>
      {suggestion === "add_certificate" && (
        <button type="button" onClick={onAddCertificate} className={action}>
          {label ?? t("addCertificate")}
        </button>
      )}
      {(suggestion === "sell_to_merchant" || code === "luxury_brand") && (
        <Link href="/sell/new" className={action}>
          {label ?? t("sellToMerchant")}
        </Link>
      )}
    </div>
  );
}
