import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const OFFER_STATUSES = ["pending", "held", "accepted", "withdrawn"] as const;
export type OfferStatusFilter = (typeof OFFER_STATUSES)[number];

// Only sets ?status= in the URL: the API does the filtering
export default async function OfferStatusTabs({
  current,
  basePath = "/account/offers",
}: {
  current?: OfferStatusFilter;
  basePath?: "/account/offers" | "/dashboard/offers";
}) {
  const t = await getTranslations("Account.offers.tabs");

  return (
    <nav className="mb-4 flex flex-wrap gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit">
      {[undefined, ...OFFER_STATUSES].map((status) => (
        <Link
          key={status ?? "all"}
          href={status ? `${basePath}?status=${status}` : basePath}
          aria-current={current === status ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-bold",
            current === status ? "bg-[#0F4A31] text-white" : "text-muted-foreground",
          )}
        >
          {t(status ?? "all")}
        </Link>
      ))}
    </nav>
  );
}
