import { getTranslations } from "next-intl/server";

import TabHighlight from "@/components/motion/tab-highlight";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const OFFER_STATUSES = ["pending", "held", "accepted", "withdrawn"] as const;
export type OfferStatusFilter = (typeof OFFER_STATUSES)[number];

// Only sets ?status= in the URL: the API does the filtering
export default async function OfferStatusTabs({
  current,
  basePath = "/account/offers",
  side,
}: {
  current?: OfferStatusFilter;
  basePath?: "/account/offers" | "/dashboard/offers";
  // Kept when switching status: the account's received offers
  side?: "received";
}) {
  const t = await getTranslations("Account.offers.tabs");

  return (
    <nav className="mb-5 flex flex-wrap gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit">
      {[undefined, ...OFFER_STATUSES].map((status) => (
        <Link
          key={status ?? "all"}
          href={{
            pathname: basePath,
            query: { ...(side && { side }), ...(status && { status }) },
          }}
          aria-current={current === status ? "page" : undefined}
          className={cn(
            "relative rounded-lg px-3 py-1.5 text-xs font-bold",
            current === status ? "text-white" : "text-muted-foreground hover:bg-[#f4f8f6] hover:text-foreground",
          )}
        >
          {/* Slides over from the last tab once the new list is in */}
          {current === status && <TabHighlight group={`offer-tabs-${basePath}`} />}
          <span className="relative">{t(status ?? "all")}</span>
        </Link>
      ))}
    </nav>
  );
}
