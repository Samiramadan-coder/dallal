import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getMyListing } from "@/lib/api/listings";
import { requireStore } from "@/lib/store-session";
import { LISTING_EDITORS } from "@/types/my-store";
import AccountPageHeader from "@/components/account/page-header";
import ListingFormLoader from "@/components/listing-form/listing-form-loader";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ListingForm.pages");
  return { title: t("edit") };
}

// /dashboard/listings/{id}/edit: one of the managed store's listings
export default async function Page({ params }: Props) {
  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) notFound();

  const [{ store }, t] = await Promise.all([
    requireStore(LISTING_EDITORS),
    getTranslations("ListingForm.pages"),
  ]);
  const listing = await getMyListing("store", listingId);
  if (!listing) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <AccountPageHeader eyebrow={store.name} title={t("edit")} description={listing.title} />
      <ListingFormLoader mode="store" listing={listing} doneHref="/dashboard/listings" />
    </div>
  );
}
