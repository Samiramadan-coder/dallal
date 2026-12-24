import { getFormatter, getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import { supportAboutHref } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import type { Report } from "@/types/report";
import ReportStatusBadge from "./status-badge";
import ReportTargetLine from "./report-target";

export default async function ReportRow({ report }: { report: Report }) {
  const [t, format] = await Promise.all([getTranslations("Account.reports"), getFormatter()]);
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium" });

  return (
    <li className={cardClass}>
      <div className="flex flex-wrap items-center gap-2">
        <ReportStatusBadge status={report.status} label={report.status_label} />
        <span className="text-xs text-muted-foreground">{report.target.type_label}</span>
        <time dateTime={report.created_at} className="ms-auto text-xs text-muted-foreground">
          {date(report.created_at)}
        </time>
      </div>

      <ReportTargetLine target={report.target} />

      <p className="mt-1 text-sm font-semibold text-foreground">{report.reason_label}</p>
      {report.text && <p className="mt-1 text-sm italic break-words text-muted-foreground">“{report.text}”</p>}
      {report.photos_count > 0 && (
        <p className="mt-1 text-xs text-muted-foreground">{t("photos", { count: report.photos_count })}</p>
      )}

      {report.outcome && (
        <p className="mt-3 rounded-xl bg-[#f7f4ee] px-4 py-3 text-sm text-[#4A4840]">{report.outcome}</p>
      )}
      {report.resolved_at && (
        <p className="mt-2 text-xs text-muted-foreground">{t("resolvedOn", { date: date(report.resolved_at) })}</p>
      )}
      <Link
        href={supportAboutHref("report_follow_up", report.id)}
        className="mt-3 inline-block text-xs font-semibold text-[#1B6B4A] hover:underline"
      >
        {t("askSupport")}
      </Link>
    </li>
  );
}
