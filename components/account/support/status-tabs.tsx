import { getTranslations } from "next-intl/server";

import { SUPPORT_TICKETS_HREF } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { SUPPORT_STATUSES, type SupportStatus } from "@/types/support";

// Only sets ?status= in the URL: the API does the filtering
export default async function TicketStatusTabs({ current }: { current?: SupportStatus }) {
  const t = await getTranslations("Support.tickets.tabs");

  return (
    <nav className="mb-4 flex flex-wrap gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit">
      {[undefined, ...SUPPORT_STATUSES].map((status) => (
        <Link
          key={status ?? "all"}
          href={status ? `${SUPPORT_TICKETS_HREF}?status=${status}` : SUPPORT_TICKETS_HREF}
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
