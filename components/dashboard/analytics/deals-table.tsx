import { getFormatter, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { showMoney, type SaleDeal } from "@/types/analytics";

import { TableCard, cell, headCell } from "./table-card";

// The period's deals, newest first. The status label comes from the API
export default async function DealsTable({ deals }: { deals: SaleDeal[] }) {
  const [t, format] = await Promise.all([getTranslations("Dashboard.analytics.deals"), getFormatter()]);

  return (
    <TableCard title={t("title")} description={t("description")} empty={deals.length === 0 ? t("empty") : null}>
      <thead>
        <tr>
          <th scope="col" className={`${headCell} w-full text-start`}>{t("listing")}</th>
          <th scope="col" className={headCell}>{t("soldAt")}</th>
          <th scope="col" className={headCell}>{t("quantity")}</th>
          <th scope="col" className={headCell}>{t("amount")}</th>
          <th scope="col" className={headCell}>{t("status")}</th>
        </tr>
      </thead>
      <tbody>
        {deals.map((deal) => (
          <tr key={deal.id} className="border-t border-[#f1ebdf]">
            <td className={`${cell} text-start font-semibold`}>
              <Link href={`/listing/${deal.listing.id}`} className="hover:text-[#1B6B4A] hover:underline">
                {deal.listing.title}
              </Link>
            </td>
            <td className={cell}>{format.dateTime(new Date(deal.sold_at), { dateStyle: "medium" })}</td>
            <td className={cell}>{format.number(deal.quantity)}</td>
            <td className={`${cell} font-bold`}>{showMoney(deal.amount)}</td>
            <td className={cell}>
              <span className="rounded-full bg-[#e8f2ec] px-2.5 py-1 text-[11px] font-bold text-[#1B6B4A]">
                {deal.status_label}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </TableCard>
  );
}
