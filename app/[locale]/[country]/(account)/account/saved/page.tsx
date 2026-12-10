import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getFollowedStores } from "@/lib/api/stores";
import AccountPageHeader from "@/components/account/page-header";
import FollowedStores from "@/components/account/saved/followed-stores";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.saved");
  return { title: t("title") };
}

// Saved listings (coming with the listings API) and the followed stores
export default async function Page() {
  const [t, tAccount, stores] = await Promise.all([
    getTranslations("Account.pages.saved"),
    getTranslations("Account"),
    getFollowedStores(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <AccountPageHeader title={t("title")} description={t("description")} />

      <FollowedStores stores={stores} />

      <section aria-labelledby="saved-listings-title">
        <h2 id="saved-listings-title" className="text-lg font-bold text-foreground">
          {t("listings")}
        </h2>
        <div className="mt-3 rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
          {tAccount("comingSoon")}
        </div>
      </section>
    </div>
  );
}
