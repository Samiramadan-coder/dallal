import { HandCoins, MessageSquare, Tag, Tags } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

// null = couldn't be loaded
type Counts = Record<"listings" | "offers" | "sellRequests" | "messages", number | null>;

const STATS = [
  { key: "listings", href: "/dashboard/listings?status=active", icon: Tag },
  { key: "offers", href: "/dashboard/offers?status=pending", icon: Tags },
  { key: "sellRequests", href: "/dashboard/sell-requests", icon: HandCoins },
  { key: "messages", href: "/dashboard/messages", icon: MessageSquare },
] as const;

// What the store has open now; each number opens its page
export default async function StoreStats({
  counts,
  moreSellRequests,
}: {
  counts: Counts;
  // The new ones are counted on the first page only: there may be more
  moreSellRequests: boolean;
}) {
  const [t, format] = await Promise.all([getTranslations("Dashboard.overview.stats"), getFormatter()]);

  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      {STATS.map(({ key, href, icon: Icon }) => {
        const count = counts[key];
        return (
          <li key={key}>
            <Link
              href={href}
              className="block h-full rounded-2xl border border-[#efe8db] bg-white px-4 pb-5 pt-4 transition-colors hover:border-[#C9A24D]"
            >
              <Icon aria-hidden className="size-4 text-primary" />
              <p className="mt-5 text-[28px] font-bold leading-none text-foreground ltr:font-playfair">
                {count === null ? "—" : format.number(count)}
                {key === "sellRequests" && moreSellRequests && "+"}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">{t(key)}</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
