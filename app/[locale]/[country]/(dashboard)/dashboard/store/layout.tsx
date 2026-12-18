import { ExternalLink } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";
import AccountPageHeader from "@/components/account/page-header";
import SettingsTabs from "@/components/store-settings/settings-tabs";

// /dashboard/store/*: the store's page settings (profile, branches, pricing)
export default async function StoreSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ store }, t] = await Promise.all([
    requireStore(STORE_EDITORS),
    getTranslations("Dashboard"),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <AccountPageHeader
          eyebrow={store.name}
          title={t("pages.store.title")}
          description={t("pages.store.description")}
        />
        {/* /store/{id} redirects to the store's own address */}
        <Link
          href={`/store/${store.id}`}
          country={store.country.toLowerCase()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3.5 py-2 text-sm font-semibold text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.06)]"
        >
          <ExternalLink className="size-4" />
          {t("storeSettings.viewPage")}
        </Link>
      </div>
      <SettingsTabs />
      {children}
    </div>
  );
}
