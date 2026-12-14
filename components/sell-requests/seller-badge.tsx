import { BadgeCheck, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { SellInboxRequest } from "@/types/sell-request";

// Who's selling, without naming them
export default async function SellerBadge({ seller }: { seller: SellInboxRequest["seller"] }) {
  const t = await getTranslations("Dashboard.sellRequests.seller");
  const Icon = seller.verified ? BadgeCheck : UserRound;
  const kind = seller.type === "individual" ? "individual" : "other";

  return (
    <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A]">
      <Icon className="size-3.5" aria-hidden />
      {t(seller.verified ? `verified.${kind}` : `unverified.${kind}`)}
    </span>
  );
}
