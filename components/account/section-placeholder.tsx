import { getTranslations } from "next-intl/server";
import AccountPageHeader from "./page-header";

// Temporary body for /account and /dashboard sections that haven't been
// designed yet. Never sample data: these are the user's own figures
export default async function SectionPlaceholder({
  section,
  area = "Account",
  eyebrow,
}: {
  // Key under "<area>.pages"
  section: string;
  // "Dashboard" for the store's sections
  area?: "Account" | "Dashboard";
  eyebrow?: string;
}) {
  const [t, tAccount] = await Promise.all([
    getTranslations(area),
    getTranslations("Account"),
  ]);

  return (
    <div>
      <AccountPageHeader
        eyebrow={eyebrow}
        title={t(`pages.${section}.title`)}
        description={t(`pages.${section}.description`)}
      />
      <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-16 text-center text-sm text-muted-foreground">
        {tAccount("comingSoon")}
      </div>
    </div>
  );
}
