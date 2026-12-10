"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { useCountryParam } from "@/i18n/navigation";
import { useCalculation } from "@/hook/use-calculation";
import { liveEstimateInput } from "@/lib/listing-form/live-estimate";
import { useListingValues, useListingWizard } from "./context";
import { hintClass } from "./styles";

// The price step's estimate for live categories: today's gold value from
// the calculator, plus the making and the stones as typed. The review step
// shows the API's own price once the draft is saved
export default function LivePricePreview() {
  const t = useTranslations("ListingForm.price.preview");
  const locale = useLocale();
  const country = useCountryParam();
  const { fields, hasMakingDefault } = useListingWizard();
  const values = useListingValues();

  const { request, stones } = liveEstimateInput(fields, values);
  const quote = useCalculation(
    "value",
    request && country ? { ...request, country: country.toUpperCase() } : null,
  );
  const data = quote.data;

  const money = useMemo(() => {
    if (!data) return null;
    const format = new Intl.NumberFormat(locale, { style: "currency", currency: data.currency });
    return (amount: number) => format.format(amount);
  }, [data, locale]);

  let body: React.ReactNode;
  if (!request) body = <p className={hintClass}>{t("missing")}</p>;
  else if (!data || !money) {
    body = <p className={hintClass} role="status">{quote.error ? t("unavailable") : t("calculating")}</p>;
  } else {
    const rows = [
      { key: "gold_value", amount: data.gold_value.amount },
      { key: "making", amount: data.making.amount },
      { key: "stones", amount: stones },
    ].filter((row) => row.amount > 0);
    const total = data.with_making.amount + stones;

    body = (
      <>
        <p className="text-2xl font-bold text-[#0F4A31]" dir="ltr">{money(total)}</p>
        <p className={hintClass}>{t("total")}</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {rows.map((row) => (
            <div key={row.key} className="contents">
              <dt className="text-[#4A4840]">{t(row.key)}</dt>
              <dd className="text-end font-semibold" dir="ltr">{money(row.amount)}</dd>
            </div>
          ))}
        </dl>
        <p className={cn(hintClass, "mt-3")}>
          {t("note")}
          {hasMakingDefault && !request.making && ` ${t("makingDefault")}`}
        </p>
      </>
    );
  }

  return (
    <section
      aria-live="polite"
      className="mt-6 rounded-xl border border-[#dbe7e1] bg-[#f4f8f6] p-4"
    >
      <h3 className="mb-2 text-sm font-semibold text-[#4A4840]">{t("title")}</h3>
      {body}
    </section>
  );
}
