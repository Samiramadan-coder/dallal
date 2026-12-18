"use client";

import { useTranslations } from "next-intl";
import { useBrowseFilters } from "@/providers/browse-filters";
import { getCategoryFilterFields } from "@/lib/browse-params";
import { optionsFacet, withCounts } from "@/lib/search-facets";
import CategoryFieldFilter from "./category-field-filter";
import CheckboxList from "./checkbox-list";
import CityFilter from "./city-filter";
import PriceFilter from "./price-filter";
import Section from "./section";
import SellerTypeFilter from "./seller-type-filter";
import Toggle from "./toggle";
import TypeFilter from "./type-filter";

/** Filter fields, shared by the desktop sidebar and the mobile sheet. */
export default function FilterFields() {
  const t = useTranslations("Browse.filters");
  const {
    filters,
    setFilters,
    activeCategory,
    fixedCategory,
    commonFields,
    facets,
  } = useBrowseFilters();

  // These two only filter inside a category, while the catalog offers them
  const common = (key: string) =>
    activeCategory
      ? commonFields.find((f) => f.key === key && f.filterable)
      : undefined;
  const conditionField = common("condition");
  const negotiable = common("negotiable");

  return (
    <div>
      {activeCategory ? (
        <>
          <TypeFilter category={activeCategory} />
          {getCategoryFilterFields(activeCategory).map((field) => (
            <CategoryFieldFilter key={field.key} field={field} />
          ))}
        </>
      ) : (
        <p className="mb-1 border-b border-[rgba(27,107,74,0.08)] pb-3 text-xs leading-relaxed text-muted-foreground">
          {t("hint")}
        </p>
      )}

      <PriceFilter />
      <CityFilter />
      {/* A route's category is the individual market: one kind of seller */}
      {!fixedCategory && <SellerTypeFilter />}

      {conditionField?.options?.length ? (
        <Section title={conditionField.label}>
          <CheckboxList
            options={withCounts(
              conditionField.options,
              optionsFacet(facets, "condition"),
              filters.condition,
            )}
            selected={filters.condition}
            onChange={(v) => setFilters({ condition: v })}
          />
        </Section>
      ) : null}

      {!fixedCategory && (
        <div className="py-2.5">
          <Toggle
            label={t("delivery")}
            checked={filters.delivery}
            onChange={(v) => setFilters({ delivery: v || null })}
          />
        </div>
      )}

      {negotiable && (
        <div className="py-2.5">
          <Toggle
            label={negotiable.label}
            count={
              optionsFacet(facets, "negotiable")?.values.find(
                (v) => v.value === true,
              )?.count
            }
            checked={filters.negotiable}
            onChange={(v) => setFilters({ negotiable: v || null })}
          />
        </div>
      )}
    </div>
  );
}
