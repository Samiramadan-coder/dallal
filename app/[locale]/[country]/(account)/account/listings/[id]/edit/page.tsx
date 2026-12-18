import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getMyListing } from "@/lib/api/listings";
import AccountPageHeader from "@/components/account/page-header";
import ListingFormLoader from "@/components/listing-form/listing-form-loader";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ListingForm.pages");
  return { title: t("edit") };
}

// /account/listings/{id}/edit: one of my individual-market listings
export default async function Page({ params }: Props) {
  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) notFound();

  const [listing, t] = await Promise.all([
    getMyListing("personal", listingId),
    getTranslations("ListingForm.pages"),
  ]);
  if (!listing) notFound();

  return (
    <div className="max-w-3xl">
      <AccountPageHeader title={t("edit")} description={listing.title} />
      <ListingFormLoader mode="personal" listing={listing} doneHref="/account/listings" />
    </div>
  );
}
