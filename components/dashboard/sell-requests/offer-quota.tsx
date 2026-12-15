import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

// The plan's monthly offers on sell requests. `used` once the API sends it
export default async function OfferQuota({ limit, used }: { limit: number | null; used?: number }) {
  const t = await getTranslations("Dashboard.sellRequests.quota");
  // A count near the limit points to a bigger plan
  const nearLimit = limit !== null && used !== undefined && used >= limit * 0.8;

  return (
    <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <span>
        {limit === null ? t("unlimited") : used === undefined ? t("limit", { limit }) : t("used", { used, limit })}
      </span>
      {nearLimit && (
        <Link href="/dashboard/billing" className="font-bold text-[#1B6B4A] hover:underline">
          {t("upgrade")}
        </Link>
      )}
    </p>
  );
}
