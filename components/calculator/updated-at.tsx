"use client";

import { useTranslations } from "next-intl";
import { usePricesUpdatedAt } from "@/hook/use-metal-rates";

// "Indicative rates — last updated 24 Nov, 11:59 PM", from the prices API
export default function UpdatedAt() {
  const t = useTranslations("Calculator.hero");
  const time = usePricesUpdatedAt();
  return <>{t("updated", { time: time ?? "–" })}</>;
}
