import { getFormatter, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { showMoney, type TopListing } from "@/types/analytics";

import { TableCard, cell, headCell } from "./table-card";

// Up to 10, as the API ranks them
export default async function TopListings({ listings }: { listings: TopListing[] }) {
  const [t, format] = await Promise.all([getTranslations("Dashboard.analytics.topListings"), getFormatter()]);

  return (
    <TableCard title={t("title")} description={t("description")} empty={listings.length === 0 ? t("empty") : null}>
      <thead>
        <tr>
          <th scope="col" className={`${headCell} w-full text-start`}>{t("listing")}</th>
          <th scope="col" className={headCell}>{t("views")}</th>
          <th scope="col" className={headCell}>{t("offers")}</th>
          <th scope="col" className={headCell}>{t("sold")}</th>
          <th scope="col" className={headCell}>{t("revenue")}</th>
        </tr>
      </thead>
      <tbody>
        {listings.map((listing) => (
          <tr key={listing.id} className="border-t border-[#f1ebdf]">
            <td className={`${cell} text-start font-semibold`}>
              <Link href={`/listing/${listing.id}`} className="hover:text-[#1B6B4A] hover:underline">
                {listing.title}
              </Link>
            </td>
            <td className={cell}>{format.number(listing.views)}</td>
            <td className={cell}>{format.number(listing.offers)}</td>
            <td className={cell}>{format.number(listing.sold)}</td>
            <td className={`${cell} font-bold text-[#1B6B4A]`}>{showMoney(listing.revenue)}</td>
          </tr>
        ))}
      </tbody>
    </TableCard>
  );
}
