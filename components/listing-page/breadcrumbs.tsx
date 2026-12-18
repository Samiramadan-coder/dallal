import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { Listing } from "@/types/listing";

// Home › market › category › listing. Store categories are browsed on
// /browse, individual ones on /market/{category}
export default async function Breadcrumbs({ listing, merchant }: { listing: Listing; merchant: boolean }) {
  const t = await getTranslations("ListingPage.breadcrumbs");
  const crumbs = [
    { href: "/", label: t("home") },
    merchant
      ? { href: "/browse", label: t("browse") }
      : { href: "/market", label: t("market") },
    merchant
      ? { href: { pathname: "/browse", query: { category: listing.category } }, label: listing.category_name }
      : { href: `/market/${listing.category}`, label: listing.category_name },
  ];

  return (
    <nav aria-label={t("label")}>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {crumbs.map((crumb) => (
          <li key={crumb.label} className="inline-flex items-center gap-1">
            <Link href={crumb.href} className="hover:text-foreground hover:underline">
              {crumb.label}
            </Link>
            <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </li>
        ))}
        <li aria-current="page" className="max-w-[16rem] truncate font-semibold text-foreground">
          {listing.title}
        </li>
      </ol>
    </nav>
  );
}
