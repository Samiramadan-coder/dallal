import { BellRing } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import AccountLoadError from "@/components/account/load-error";
import { getAlertSummaries } from "@/lib/api/alert-summaries";
import { getAlerts } from "@/lib/api/saved";

import AlertRow from "./alert-row";

export default async function AlertList() {
  const [t, alerts] = await Promise.all([
    getTranslations("Account.pages.alerts"),
    getAlerts(),
  ]);
  if (!alerts) return <AccountLoadError message={t("loadError")} />;

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center">
        <BellRing className="size-8 text-[#C9A24D]" aria-hidden />
        <p className="mt-3 text-sm text-muted-foreground">{t("empty")}</p>
        <Link
          href="/browse"
          className="mt-4 rounded-lg bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#165a3e]"
        >
          {t("browse")}
        </Link>
      </div>
    );
  }

  const texts = await getAlertSummaries(alerts);

  return (
    <ul className="flex flex-col gap-3">
      {alerts.map((alert) => (
        <AlertRow key={alert.id} alert={alert} {...texts.get(alert.id)!} />
      ))}
    </ul>
  );
}
