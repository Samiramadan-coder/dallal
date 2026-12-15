import { getTranslations } from "next-intl/server";

import { earlyAccess } from "@/components/sell-requests/summary";
import type { SellRequestBase } from "@/types/sell-request";

// The store sees the request before stores on lower plans
export default async function EarlyAccessBadge({
  request,
  headStart,
}: {
  request: SellRequestBase;
  // The plan's head start in minutes; undefined when the plan couldn't load
  headStart: number | undefined;
}) {
  if (!earlyAccess(request, headStart)) return null;
  const t = await getTranslations("Dashboard.sellRequests");

  return (
    <span
      title={t("earlyAccessHint")}
      className="rounded-full border border-[#C9A24D] bg-[#fbf5e6] px-3 py-1 text-[11px] font-bold text-[#8a6a1f]"
    >
      {t("earlyAccess")}
    </span>
  );
}
