import { Bell } from "lucide-react";
import { getTranslations } from "next-intl/server";
import OverviewPanel, { PanelEmpty } from "./panel";

// TODO: list the latest notifications once they have an API. Until then
// there's no activity to show
export default async function RecentActivity() {
  const t = await getTranslations("Account.overview.activity");

  return (
    <OverviewPanel
      title={t("title")}
      linkLabel={t("all")}
      href="/account/notifications"
    >
      <PanelEmpty icon={Bell} text={t("empty")} />
    </OverviewPanel>
  );
}
