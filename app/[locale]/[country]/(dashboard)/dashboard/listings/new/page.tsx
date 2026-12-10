import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { requireStore } from "@/lib/store-session";
import { LISTING_EDITORS } from "@/types/my-store";
import AccountPageHeader from "@/components/account/page-header";
import ListingFormLoader from "@/components/listing-form/listing-form-loader";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ListingForm.pages");
  return { title: t("new") };
}

// /dashboard/listings/new: a listing of the managed store (merchant
// categories). Viewers are sent to the dashboard's home
export default async function Page() {
  const [{ store }, t] = await Promise.all([
    requireStore(LISTING_EDITORS),
    getTranslations("ListingForm.pages"),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <AccountPageHeader eyebrow={store.name} title={t("new")} description={t("newDescription")} />
      <ListingFormLoader mode="store" doneHref="/dashboard/listings" />
    </div>
  );
}
