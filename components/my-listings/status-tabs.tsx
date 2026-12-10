import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { STATUS_PARAM, STATUS_TABS } from "@/lib/listing-status";
import type { ListingStatus, MyListings } from "@/types/listing";

// Links, not client state: the status is a URL param and the API filters.
// A tab with nothing in it is hidden, except All and the current one
export default async function StatusTabs({
  basePath,
  current,
  counts,
  q,
}: {
  basePath: string;
  // The search, kept when the tab changes
  q?: string;
  current: ListingStatus | null;
  counts: MyListings["counts"];
}) {
  const t = await getTranslations("MyListings.status");
  const total = Object.values(counts).reduce((sum, count) => sum + (count ?? 0), 0);
  const tabs = STATUS_TABS.filter(
    (tab) => tab === "all" || tab === current || (counts[tab] ?? 0) > 0,
  );

  return (
    <nav aria-label={t("label")} className="-mx-1 mb-5 overflow-x-auto pb-1">
      <ul className="flex min-w-max gap-2 px-1">
        {tabs.map((tab) => {
          const active = tab === "all" ? current === null : tab === current;
          const count = tab === "all" ? total : (counts[tab] ?? 0);
          return (
            <li key={tab}>
              <Link
                href={{
                  pathname: basePath,
                  query: { ...(tab === "all" ? {} : { [STATUS_PARAM]: tab }), ...(q ? { q } : {}) },
                }}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-[#1B6B4A] bg-[#1B6B4A] text-white"
                    : "border-[#e2d9c6] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
                )}
              >
                {t(tab)}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs",
                    active ? "bg-white/20" : "bg-[#f3ede1] text-[#8A8678]",
                  )}
                >
                  {count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
