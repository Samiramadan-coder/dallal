import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type SavedTab = "listings" | "stores";

const pill =
  "rounded-full border px-4 py-1.5 text-xs font-bold transition-colors";
const active = "border-transparent bg-[#071E14] text-[#C9A445]";
const idle =
  "border-[rgba(27,107,74,0.15)] bg-white text-[#4A4840] hover:border-[rgba(27,107,74,0.4)]";

// Saved listings / followed stores switch; each tab is its own URL
export default async function SavedTabs({
  tab,
  listings,
  stores,
}: {
  tab: SavedTab;
  listings: number | null;
  stores: number;
}) {
  const t = await getTranslations("Account.pages.saved");
  const tabs = [
    { key: "listings" as const, href: "/account/saved", label: t("listings"), count: listings },
    { key: "stores" as const, href: "/account/saved?tab=stores", label: t("tabStores"), count: stores },
  ];

  return (
    <nav aria-label={t("title")} className="mb-5 flex flex-wrap gap-2">
      {tabs.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={tab === item.key ? "page" : undefined}
          className={cn(pill, tab === item.key ? active : idle)}
        >
          {item.label}
          {item.count !== null && <span className="ms-1.5 opacity-60">{item.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
