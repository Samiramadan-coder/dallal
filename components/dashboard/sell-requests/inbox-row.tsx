import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import RequestPhoto from "@/components/sell-requests/photo";
import StatusBadge from "@/components/sell-requests/status-badge";
import { sellRequestTitle, timeLeft } from "@/components/sell-requests/summary";
import { StaggerItem } from "@/components/motion/stagger";
import { rowChevronClass, rowClass, rowLinkClass } from "@/components/sell-requests/styles";
import { Link } from "@/i18n/navigation";
import type { SellInboxRequest } from "@/types/sell-request";
import SellerBadge from "@/components/sell-requests/seller-badge";
import EarlyAccessBadge from "./early-access-badge";

export default async function InboxRow({
  request,
  headStart,
}: {
  request: SellInboxRequest;
  // The plan's head start in minutes, for the early-access badge
  headStart?: number;
}) {
  const [t, ts] = await Promise.all([
    getTranslations("Dashboard.sellRequests"),
    getTranslations("Account.sellRequests"),
  ]);
  const title = sellRequestTitle(request);
  const left = timeLeft(request);
  const line = [
    request.category_name,
    request.city.name,
    request.expected_price && t("asked", { price: request.expected_price.formatted }),
    t("offersCount", { count: request.offers_count }),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <StaggerItem className={rowClass}>
      <Link href={`/dashboard/sell-requests/${request.id}`} className={rowLinkClass}>
        <RequestPhoto src={request.photos[0]} alt={title} className="size-20" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            {request.is_new && (
              <span className="rounded-full bg-[#C9A24D] px-3 py-1 text-[11px] font-bold text-[#1A1A14]">{t("new")}</span>
            )}
            <EarlyAccessBadge request={request} headStart={headStart} />
            <StatusBadge status={request.status} label={request.status_label} />
            {left && <span className="text-xs text-muted-foreground">{ts("timeLeft", left)}</span>}
          </span>
          <span className="mt-1.5 block truncate text-base font-bold text-foreground ltr:font-playfair">{title}</span>
          <span className="block text-xs text-muted-foreground">{line}</span>
          <SellerBadge seller={request.seller} />
        </span>
        <ChevronRight className={rowChevronClass} aria-hidden />
      </Link>
    </StaggerItem>
  );
}
