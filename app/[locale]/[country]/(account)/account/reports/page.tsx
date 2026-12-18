import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import ReportRow from "@/components/account/reports/report-row";
import ReportStatusTabs from "@/components/account/reports/status-tabs";
import Pagination from "@/components/reusable/pagination";
import { Link } from "@/i18n/navigation";
import { getMyReports } from "@/lib/api/reports";
import { REPORT_STATUSES } from "@/types/report";

type Props = { searchParams: Promise<{ page?: string; status?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.reports");
  return { title: t("title") };
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const page = Number(params.page);
  const status = REPORT_STATUSES.find((item) => item === params.status);
  const [t, tPage, reports] = await Promise.all([
    getTranslations("Account.reports"),
    getTranslations("Account.pages.reports"),
    getMyReports({ status, page: Number.isInteger(page) && page > 1 ? page : undefined }),
  ]);

  return (
    <div>
      <AccountPageHeader title={tPage("title")} description={tPage("description")} />
      <ReportStatusTabs current={status} />

      {!reports ? (
        <AccountLoadError message={t("loadError")} />
      ) : reports.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center">
          <p className="mb-4 text-sm text-muted-foreground">{t(status ? "emptyStatus" : "empty")}</p>
          <Link href="/browse" className="text-sm font-bold text-[#1B6B4A] hover:underline">
            {t("browse")}
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {reports.data.map((report) => (
              <ReportRow key={report.id} report={report} />
            ))}
          </ul>
          <Pagination page={reports.meta.current_page} lastPage={reports.meta.last_page} />
        </>
      )}
    </div>
  );
}
