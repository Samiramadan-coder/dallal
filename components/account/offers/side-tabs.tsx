import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const OFFER_SIDES = ["sent", "received"] as const;
export type OfferSide = (typeof OFFER_SIDES)[number];

// Offers the user sent as a buyer, or received on their own listings in the
// individual market. Switching side starts from all statuses
export default async function OfferSideTabs({ current }: { current: OfferSide }) {
  const t = await getTranslations("Account.offers.sides");

  return (
    <nav aria-label={t("label")} className="mb-3 flex gap-5 border-b border-[#e2d9c6]">
      {OFFER_SIDES.map((side) => (
        <Link
          key={side}
          href={side === "sent" ? "/account/offers" : { pathname: "/account/offers", query: { side } }}
          aria-current={current === side ? "page" : undefined}
          className={cn(
            "-mb-px border-b-2 pb-2.5 text-sm font-bold",
            current === side
              ? "border-[#1B6B4A] text-[#0F4A31]"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {t(side)}
        </Link>
      ))}
    </nav>
  );
}
