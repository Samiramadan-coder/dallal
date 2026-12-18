import { useTranslations } from "next-intl";
import { useBrowseFilters } from "@/providers/browse-filters";
import { sellerTypes } from "@/lib/browse-params";
import Section from "./section";

// Stores, individuals or both
export default function SellerTypeFilter() {
  const t = useTranslations("Browse.filters");
  const { filters, setFilters } = useBrowseFilters();

  return (
    <Section title={t("sellerType")}>
      {[null, ...sellerTypes].map((option) => (
        <label
          key={option ?? "all"}
          className="flex cursor-pointer items-center gap-2.5 py-1.5 text-sm text-[#4A4840]"
        >
          <input
            type="radio"
            checked={filters.seller_type === option}
            onChange={() => setFilters({ seller_type: option })}
            className="size-4 accent-[#1B6B4A]"
          />
          {t(`sellers.${option ?? "all"}`)}
        </label>
      ))}
    </Section>
  );
}
