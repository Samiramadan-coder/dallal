import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountPageHeader from "@/components/account/page-header";
import Reveal from "@/components/motion/reveal";
import { Link } from "@/i18n/navigation";
import type { SellRequestBase } from "@/types/sell-request";
import StatusBadge from "./status-badge";
import { sellRequestTitle, timeLeft } from "./summary";

// The top of a request's page, for the seller and for the store
export default async function RequestHeader({
  request,
  back,
  eyebrow,
  badge,
}: {
  request: SellRequestBase;
  back: { href: string; label: string };
  eyebrow?: string;
  // Shown after the status, e.g. the store's early access
  badge?: React.ReactNode;
}) {
  const t = await getTranslations("Account.sellRequests");
  const left = timeLeft(request);

  return (
    <Reveal onMount>
      <Link
        href={back.href}
        className="group mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft
          className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
          aria-hidden
        />
        {back.label}
      </Link>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={request.status} label={request.status_label} />
        {badge}
        {left && <span className="text-xs text-muted-foreground">{t("timeLeft", left)}</span>}
      </div>
      <AccountPageHeader
        eyebrow={eyebrow}
        title={sellRequestTitle(request)}
        description={`${request.category_name} · ${request.city.name}`}
      />
    </Reveal>
  );
}
