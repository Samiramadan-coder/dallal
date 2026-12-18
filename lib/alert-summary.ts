// What an alert searches for, in words: the same labels as the browse chips

import type { getTranslations } from "next-intl/server";

import { formatRange } from "@/components/browse/format-range";
import { currencyLabel } from "@/lib/currency";
import type { Catalog, CatalogCategory, CatalogField } from "@/types/catalog";
import type { City, Country } from "@/types/global";
import type { Alert, AlertParams } from "@/types/saved";

export type SummaryContext = {
  // All of the alert's country
  catalog: Catalog;
  cities: City[];
  country: Country | undefined;
  locale: string;
  t: Awaited<ReturnType<typeof getTranslations<"Browse">>>;
};

type FilterValue = NonNullable<AlertParams["filters"]>[string];

const toNumber = (value: number | string | null | undefined) =>
  value === null || value === undefined || value === "" ? null : Number(value);

// null when the value can't be put in words
function filterLabel(
  field: CatalogField,
  value: FilterValue,
  locale: string,
): string | null {
  if (typeof value === "object" && !Array.isArray(value)) {
    const min = toNumber(value.min);
    const max = toNumber(value.max);
    if (min === null && max === null) return null;
    // Saved in the base unit, which is the first one
    const unit = field.units?.[0]?.label;
    return `${field.label}: ${formatRange(min, max)}${unit ? ` ${unit}` : ""}`;
  }

  // Yes/no filters are saved as 1
  if (field.type === "bool") return Number(value) ? field.label : null;

  const values = (Array.isArray(value) ? value : [value]).map(
    (item) =>
      field.options?.find((o) => o.value === String(item))?.label ??
      String(item),
  );
  if (!values.length) return null;
  return `${field.label}: ${values.join(locale === "ar" ? "، " : ", ")}`;
}

function filterLabels(
  alert: Alert,
  category: CatalogCategory | undefined,
  { catalog, locale }: SummaryContext,
) {
  return Object.entries(alert.params.filters ?? {}).flatMap(([key, value]) => {
    const field =
      category?.fields.find((f) => f.key === key) ??
      catalog.common_fields.find((f) => f.key === key);
    const label = field ? filterLabel(field, value, locale) : null;
    return label ? [label] : [];
  });
}

export function buildAlertSummary(
  alert: Alert,
  context: SummaryContext,
): string[] {
  const { catalog, cities, country, locale, t } = context;
  const { params } = alert;
  const key = params.category ?? alert.category;
  const category = catalog.categories.find((c) => c.key === key);
  const parts = [category?.name ?? t("saveSearch.allListings")];

  const type = category?.types.find((item) => item.key === params.type);
  if (type) parts.push(type.name);
  parts.push(...filterLabels(alert, category, context));

  const min = toNumber(params.price_min);
  const max = toNumber(params.price_max);
  if (min !== null || max !== null) {
    const currency = country ? currencyLabel(country.currency, locale) : "";
    parts.push(
      t("active.price", { range: formatRange(min, max), currency }).trim(),
    );
  }

  const city = cities.find((c) => c.id === toNumber(params.city_id));
  if (city) parts.push(city.name);

  const { seller_type } = params;
  if (seller_type === "store" || seller_type === "individual") {
    parts.push(t(`filters.sellers.${seller_type}`));
  }
  if (Number(params.delivery) === 1) parts.push(t("filters.delivery"));
  if (params.store_id) {
    parts.push(t("active.store", { name: `#${params.store_id}` }));
  }
  if (params.q) parts.push(`“${params.q}”`);

  return parts;
}
