import { TrendingDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import OverviewPanel, { PanelEmpty } from "./panel";

// TODO: list the user's saved listings whose price dropped once saved
// listings have an API. Until then the user has none
export default async function LatestPriceDrops() {
  const t = await getTranslations("Account.overview.priceDrops");

  return (
    <OverviewPanel
      title={t("title")}
      linkLabel={t("all")}
      href="/account/saved"
    >
      <PanelEmpty icon={TrendingDown} text={t("empty")} />
    </OverviewPanel>
  );
}
