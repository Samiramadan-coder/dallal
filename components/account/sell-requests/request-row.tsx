import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { SellRequest } from "@/types/sell-request";
import RequestPhoto from "./photo";
import StatusBadge from "./status-badge";
import { sellRequestTitle, timeLeft } from "./summary";

export default async function RequestRow({ request }: { request: SellRequest }) {
  const t = await getTranslations("Account.sellRequests");
  const title = sellRequestTitle(request);
  const left = timeLeft(request);
  const line = [
    request.category_name,
    request.city.name,
    request.expected_price && t("asked", { price: request.expected_price.formatted }),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="rounded-2xl border border-[#efe8db] bg-white">
      <Link href={`/account/sell-requests/${request.id}`} className="flex items-center gap-4 p-4 hover:bg-[#fdfbf6]">
        <RequestPhoto src={request.photos[0]} alt={title} className="size-20" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} label={request.status_label} />
            {left && <span className="text-xs text-muted-foreground">{t("timeLeft", left)}</span>}
          </span>
          <span className="mt-1.5 block truncate text-base font-bold text-foreground ltr:font-playfair">{title}</span>
          <span className="block text-xs text-muted-foreground">{line}</span>
          {request.status === "rejected" && request.reject_reason && (
            <span className="mt-1 block text-xs text-[#8C1D18]">{t("reason", { reason: request.reject_reason })}</span>
          )}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
      </Link>
      {/* There's no repost endpoint: a new request is filled in again */}
      {request.status === "expired" && (
        <div className="border-t border-[#efe8db] px-4 py-2">
          <Link href="/sell/new" className="text-xs font-bold text-[#1B6B4A] hover:underline">
            {t("repost")}
          </Link>
        </div>
      )}
    </li>
  );
}
