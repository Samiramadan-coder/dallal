import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { REPORT_STATUSES, type ReportStatus } from "@/types/report";

// Only sets ?status= in the URL: the API does the filtering
export default async function ReportStatusTabs({ current }: { current?: ReportStatus }) {
  const t = await getTranslations("Account.reports.tabs");

  return (
    <nav className="mb-4 flex flex-wrap gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1 sm:w-fit">
      {[undefined, ...REPORT_STATUSES].map((status) => (
        <Link
          key={status ?? "all"}
          href={status ? `/account/reports?status=${status}` : "/account/reports"}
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
