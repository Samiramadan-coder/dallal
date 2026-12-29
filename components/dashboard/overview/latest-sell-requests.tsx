import { HandCoins } from "lucide-react";
import { getTranslations } from "next-intl/server";

import OverviewPanel, { PanelEmpty } from "@/components/account/overview/panel";
import { sellRequestTitle, timeLeft } from "@/components/sell-requests/summary";
import type { SellInbox } from "@/types/sell-request";

import WaitingRow from "./waiting-row";

// The latest gold people want to sell that still takes offers
export default async function LatestSellRequests({ inbox }: { inbox: SellInbox | null }) {
  const [t, ts, ta] = await Promise.all([
    getTranslations("Dashboard.overview.sellRequests"),
    getTranslations("Dashboard.sellRequests"),
    getTranslations("Account.sellRequests"),
  ]);
  const latest = (inbox?.data ?? []).filter((request) => request.status === "open").slice(0, 3);

  return (
    <OverviewPanel title={t("title")} linkLabel={t("all")} href="/dashboard/sell-requests">
      {latest.length === 0 ? (
        <PanelEmpty icon={HandCoins} text={inbox ? t("empty") : ts("loadError")} />
      ) : (
        <ul className="-mx-2 space-y-1">
          {latest.map((request) => {
            const left = timeLeft(request);
            return (
              <WaitingRow
                key={request.id}
                href={`/dashboard/sell-requests/${request.id}`}
                photo={request.photos[0]}
                title={sellRequestTitle(request)}
                note={[request.city.name, left && ta("timeLeft", left)].filter(Boolean).join(" · ")}
                badge={request.is_new ? ts("new") : undefined}
                amount={request.expected_price?.formatted}
              />
            );
          })}
        </ul>
      )}
    </OverviewPanel>
  );
}
