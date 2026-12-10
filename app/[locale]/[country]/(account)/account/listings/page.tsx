import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import MyListings from "@/components/my-listings/my-listings";

type Props = { searchParams: Promise<{ status?: string | string[]; page?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.listings");
  return { title: t("title") };
}

// /account/listings: my individual-market listings, by status
export default async function Page({ searchParams }: Props) {
  const { status, page } = await searchParams;
  return (
    <MyListings
      mode="personal"
      status={status}
      page={page}
      basePath="/account/listings"
      newHref="/market/new"
      canEdit
    />
  );
}
