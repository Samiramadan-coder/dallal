import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import AccountPageHeader from "@/components/account/page-header";
import ListingCard from "@/components/reusable/listing-card";
import { alertToBrowseHref } from "@/lib/alert-params";
import { getAlertSummaries } from "@/lib/api/alert-summaries";
import { getAlert } from "@/lib/api/saved";

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  const alertId = Number(id);
  if (!Number.isInteger(alertId) || alertId <= 0) return null;
  return getAlert(alertId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const alert = await load((await params).id);
  if (!alert) return {};
  return { title: (await getAlertSummaries([alert])).get(alert.id)!.title };
}

// One alert and its latest matches
export default async function Page({ params }: Props) {
  const { id } = await params;
  const [t, alert] = await Promise.all([
    getTranslations("Account.pages.alerts"),
    load(id),
  ]);
  if (!alert) notFound();
  const { title, summary } = (await getAlertSummaries([alert])).get(alert.id)!;

  return (
    <div>
      <Link
        href="/account/alerts"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        {t("back")}
      </Link>
      <AccountPageHeader
        title={title}
        description={`${summary} · ${alert.frequency_label}`}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">{t("latest")}</h2>
        <Link
          href={alertToBrowseHref(alert)}
          country={alert.country.toLowerCase()}
          className="rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#165a3e]"
        >
          {t("seeAll")}
        </Link>
      </div>

      {alert.matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
          {t("noMatches")}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {alert.matches.map((listing) => (
            <li key={listing.id} className="flex flex-col">
              <ListingCard listing={listing} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
