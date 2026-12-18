import { useFormatter, useLocale, useTranslations } from "next-intl";

import { boostBreakdown } from "@/lib/boost";
import { formatMoney } from "@/lib/currency";
import type { BoostPrice } from "@/types/boost";

// The order before paying: the boost, its listing and duration, the price
// with its VAT line (or a free Featured from the plan), the total and when
// it ends
export default function BoostSummary({
  boost,
  listingTitle,
  vatRate,
  includesVat,
  free,
  endsAt,
}: {
  boost: BoostPrice;
  listingTitle: string;
  vatRate: number;
  includesVat: boolean;
  // Paid with a free Featured: nothing to pay
  free: boolean;
  // null for a Bump
  endsAt: string | null;
}) {
  const t = useTranslations("Boost.summary");
  const tBoost = useTranslations("Boost");
  const format = useFormatter();
  const locale = useLocale();
  const { currency, amount } = boost.price;
  const money = (n: number) => formatMoney(n, currency, locale);
  const price = boostBreakdown(amount, vatRate, includesVat);

  const rows: [string, string][] = [
    [t("boost"), boost.label],
    [t("listing"), listingTitle],
    [t("duration"), boost.duration_days === null ? tBoost("once") : tBoost("days", { n: boost.duration_days })],
    [t("price"), money(price.net)],
  ];

  return (
    <section className="rounded-2xl border border-[#e2d9c6] bg-white p-6">
      <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>
      <dl className="mt-4 divide-y divide-[#efe8da] text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="text-end font-semibold text-foreground">{value}</dd>
          </div>
        ))}
        {free && (
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{t("freeFeatured")}</dt>
            <dd className="font-semibold text-[#1B6B4A]">{t("freeUsed", { count: 1 })}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-muted-foreground">{t("vat", { rate: vatRate })}</dt>
          <dd className="text-foreground">{free ? "—" : money(price.vat)}</dd>
        </div>
      </dl>

      <div className="mt-2 flex justify-between gap-4 border-t border-[#e2d9c6] pt-4 text-base font-bold">
        <span className="text-foreground">{t("total")}</span>
        <span className="text-foreground">{money(free ? 0 : price.total)}</span>
      </div>

      <div className="mt-3 flex flex-col gap-1 text-xs text-muted-foreground">
        {endsAt && <p>{t("endsOn", { date: format.dateTime(new Date(endsAt), { dateStyle: "long" }) })}</p>}
        <p>{t("nonRefundable")}</p>
      </div>
    </section>
  );
}
