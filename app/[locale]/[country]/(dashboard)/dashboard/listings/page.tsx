import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import { hasRole, LISTING_EDITORS, STORE_EDITORS } from "@/types/my-store";
import MyListings from "@/components/my-listings/my-listings";

type Props = { searchParams: Promise<{ status?: string | string[]; page?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.listings");
  return { title: t("title") };
}

// /dashboard/listings: the managed store's listings, by status. Every role
// sees them; viewers can't change them
export default async function Page({ searchParams }: Props) {
  const [{ store }, { status, page }] = await Promise.all([requireStore(), searchParams]);
  return (
    <MyListings
      mode="store"
      status={status}
      page={page}
      basePath="/dashboard/listings"
      newHref="/dashboard/listings/new"
      canEdit={hasRole(store.role, LISTING_EDITORS)}
      bulkHref={hasRole(store.role, STORE_EDITORS) ? "/dashboard/listings/bulk" : undefined}
      eyebrow={store.name}
    />
  );
}
