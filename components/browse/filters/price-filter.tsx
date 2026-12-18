import { useTranslations } from "next-intl";
import { useCurrency } from "@/hook/use-currency";
import { useBrowseFilters } from "@/providers/browse-filters";
import RangeInputs from "./range-inputs";
import Section from "./section";

// Price range in the browse country's currency, with or without a category
export default function PriceFilter() {
  const t = useTranslations("Browse.filters");
  const { label: currency } = useCurrency();
  const { filters, setFilters } = useBrowseFilters();
  const title = `${t("price")} (${currency})`;

  return (
    <Section title={title}>
      <RangeInputs
        min={filters.price_min}
        max={filters.price_max}
        onMin={(v) => setFilters({ price_min: v })}
        onMax={(v) => setFilters({ price_max: v })}
        minLabel={t("fieldMin", { label: title })}
        maxLabel={t("fieldMax", { label: title })}
      />
    </Section>
  );
}
