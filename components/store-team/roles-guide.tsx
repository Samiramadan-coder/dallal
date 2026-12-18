import { getTranslations } from "next-intl/server";
import SettingsCard from "@/components/account/settings/settings-card";
import { MEMBER_ROLES } from "@/types/my-store";

// What a manager, seller and viewer can do, to help pick a role
export default async function RolesGuide() {
  const t = await getTranslations("Dashboard.team.roles");
  const tRole = await getTranslations("Dashboard.team.form");

  return (
    <SettingsCard title={t("title")}>
      <dl className="grid gap-3 sm:grid-cols-3">
        {MEMBER_ROLES.map((role) => (
          <div key={role} className="rounded-xl bg-[#F8F4EA] p-4">
            <dt className="text-sm font-bold">{tRole(`roleNames.${role}`)}</dt>
            <dd className="mt-1 text-sm text-muted-foreground">{t(role)}</dd>
          </div>
        ))}
      </dl>
    </SettingsCard>
  );
}
