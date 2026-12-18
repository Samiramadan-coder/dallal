import { getLocale, getTranslations } from "next-intl/server";

import { noticeClass } from "@/components/listing-form/styles";
import type { SellPriceChange } from "@/types/sell-request";

// Why and by how much the store lowered the price after checking the piece.
// Stays after completion: it explains the price paid
export default async function PriceChange({
  change,
  isStore,
}: {
  change: SellPriceChange | null;
  isStore: boolean;
}) {
  if (!change?.lowered) return null;

  const [locale, t] = await Promise.all([getLocale(), getTranslations("Account.sellRequests.deal")]);
  // Western digits, like the API's money
  const percent = new Intl.NumberFormat(locale, {
    numberingSystem: "latn",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  }).format(change.percent);

  return (
    <div className={`${noticeClass} mt-4`}>
      <p className="font-bold">{t(isStore ? "storePriceChange" : "priceChange")}</p>
      {change.reason_label && <p>{t("priceReason", { reason: change.reason_label })}</p>}
      {/* Each part isolated: the currency is Arabic, the percent always LTR */}
      <p className="font-bold">
        <bdi>{change.difference.formatted}</bdi> · <bdi dir="ltr">{t("pricePercent", { percent })}</bdi>
      </p>
    </div>
  );
}
