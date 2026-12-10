import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getCategories } from "@/lib/api/catalog";
import { getBulkUpload } from "@/lib/api/listings";
import { UPLOAD_PARAM } from "@/lib/bulk-upload";
import { requireStore } from "@/lib/store-session";
import { STORE_EDITORS } from "@/types/my-store";
import AccountPageHeader from "@/components/account/page-header";
import SettingsCard from "@/components/account/settings/settings-card";
import ApiTokenCard from "@/components/listing-tools/api-token-card";
import BulkUpload from "@/components/listing-tools/bulk-upload";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const DIAMOND_VIP = "diamond_vip";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ListingTools");
  return { title: t("title") };
}

// /dashboard/listings/bulk-upload: many listings at once from a sheet (owners and
// managers), and the listings API token (owners). ?upload={id} reopens an
// upload in progress
export default async function Page({ searchParams }: Props) {
  const [user, params, t] = await Promise.all([
    requireStore(STORE_EDITORS),
    searchParams,
    getTranslations("ListingTools"),
  ]);
  const uploadId = Number(params[UPLOAD_PARAM]);
  const [categories, initial] = await Promise.all([
    getCategories("merchant"),
    Number.isInteger(uploadId) && uploadId > 0 ? getBulkUpload(uploadId).catch((error) => {
          // An old or unknown id: start afresh (redirects still happen)
          unstable_rethrow(error);
          return null;
        }) : null,
  ]);
  const isOwner = user.store.role === "owner";
  // Only the owner sees the plan; the API has the final word (422 plan_limit)
  const eligible = user.ownedStore?.id === user.store.id && user.ownedStore.plan === DIAMOND_VIP;

  return (
    <div className="flex flex-col gap-5">
      <AccountPageHeader eyebrow={user.store.name} title={t("title")} description={t("description")} />
      <SettingsCard title={t("upload.title")} description={t("upload.description")}>
        <BulkUpload
          storeId={user.store.id}
          categories={categories.map(({ key, name }) => ({ value: key, label: name }))}
          initial={initial}
        />
      </SettingsCard>
      {isOwner && <ApiTokenCard eligible={eligible} />}
    </div>
  );
}
