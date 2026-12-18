import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import ExportMenu from "@/components/dashboard/analytics/export-menu";
import KpiGrid, { splitKpis } from "@/components/dashboard/analytics/kpi-grid";
import RangeTabs from "@/components/dashboard/analytics/range-tabs";
import SalesSection from "@/components/dashboard/analytics/sales-section";
import Reveal from "@/components/motion/reveal";
import { getSalesReport, getStoreAnalytics } from "@/lib/api/analytics";
import { requireStore } from "@/lib/store-session";
import { ANALYTICS_RANGES, DEFAULT_RANGE } from "@/types/analytics";
import { STORE_EDITORS } from "@/types/my-store";

type Props = { searchParams: Promise<{ range?: string }> };

const DIAMOND_VIP = "diamond_vip";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.analytics");
  return { title: t("title") };
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 flex items-center gap-2.5 text-lg font-bold text-foreground ltr:font-playfair">
      <span className="h-5 w-1 rounded-full bg-[#C9A24D]" aria-hidden />
      {children}
    </h2>
  );
}

// /dashboard/analytics?range=: the store's visits, contacts and sales
// (owners and managers). The API counts the period; ?range= only picks it
export default async function Page({ searchParams }: Props) {
  const [user, params] = await Promise.all([requireStore(STORE_EDITORS), searchParams]);
  const range = ANALYTICS_RANGES.find((item) => item === params.range) ?? DEFAULT_RANGE;
  const { store } = user;
  const [tp, t, format, analytics, report] = await Promise.all([
    getTranslations("Dashboard.pages.analytics"),
    getTranslations("Dashboard.analytics"),
    getFormatter(),
    getStoreAnalytics(store.id, range),
    getSalesReport(store.id, range),
  ]);
  // Only the owner sees the plan; for anyone else the API decides (422)
  const ownPlan = user.ownedStore?.id === store.id ? user.ownedStore.plan : undefined;
  const upgrade = ownPlan !== undefined && ownPlan !== DIAMOND_VIP;
  const day = (date: string) =>
    format.dateTime(new Date(`${date}T00:00:00Z`), { dateStyle: "medium", timeZone: "UTC" });
  const { lines, bars } = splitKpis(analytics?.kpis ?? []);
  const series = analytics?.series ?? [];

  return (
    <div className="flex flex-col gap-8">
      <Reveal onMount>
        <AccountPageHeader eyebrow={store.name} title={tp("title")} description={tp("description")} />
        <div className="-mt-2 flex flex-col gap-4 rounded-2xl border border-[#efe8db] bg-white p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <RangeTabs current={range} />
            {analytics && (
              <p className="text-xs text-muted-foreground">
                {t("period", { from: day(analytics.range.from), to: day(analytics.range.to) })}
                {" · "}
                {t("followers", { count: analytics.followers })}
              </p>
            )}
          </div>
          <ExportMenu range={range} upgrade={upgrade} />
        </div>
      </Reveal>

      {!analytics ? (
        <AccountLoadError message={t("loadError")} />
      ) : (
        <>
          <section>
            <SectionTitle>{t("sections.traffic")}</SectionTitle>
            <KpiGrid kpis={lines} series={series} kind="line" />
          </section>
          <section>
            <SectionTitle>{t("sections.contacts")}</SectionTitle>
            <KpiGrid kpis={bars} series={series} kind="bar" />
          </section>
        </>
      )}

      <section>
        <SectionTitle>{t("sections.sales")}</SectionTitle>
        <SalesSection report={report} series={series} />
      </section>

      <p className="text-center text-[11px] text-[#a39d8c]">{t("live")}</p>
    </div>
  );
}
