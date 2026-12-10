import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import { getStoreTeam } from "@/lib/api/my-store";
import { STORE_EDITORS } from "@/types/my-store";
import AccountPageHeader from "@/components/account/page-header";
import TeamList from "@/components/store-team/team-list";
import RolesGuide from "@/components/store-team/roles-guide";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.team");
  return { title: t("title") };
}

// /dashboard/team: the owner invites and manages members; a manager sees
// the team and can leave it
export default async function Page() {
  const [user, t] = await Promise.all([
    requireStore(STORE_EDITORS),
    getTranslations("Dashboard.pages.team"),
  ]);
  const members = await getStoreTeam(user.store.id);

  return (
    <div className="flex flex-col gap-5">
      <AccountPageHeader eyebrow={user.store.name} title={t("title")} description={t("description")} />
      <TeamList
        members={members}
        storeName={user.store.name}
        isOwner={user.store.role === "owner"}
        meId={user.id}
      />
      <RolesGuide />
    </div>
  );
}
