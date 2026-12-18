"use client";

import { useBrowseFilters } from "@/providers/browse-filters";
import { useListingChips } from "./use-listing-chips";
import { getCategoryFilterFields } from "@/lib/browse-params";
import { TYPE_PARAM, maxParam, minParam, unitParam } from "@/lib/catalog";
import type { CatalogOption } from "@/types/catalog";
import { formatRange } from "./format-range";

export type Chip = { key: string; label: string; clear: () => void };

const labelOf = (options: CatalogOption[] | null, value: string) =>
  options?.find((o) => o.value === value)?.label ?? value;

// The filters in use, one entry per removable value
export function useActiveChips() {
  const {
    filters,
    setFilters,
    activeCategory,
    commonFields,
    cities,
    fieldFilters,
    setFieldFilters,
    selectCategory,
    fixedCategory,
  } = useBrowseFilters();

  const chips: Chip[] = [];
  const listingChips = useListingChips();

  // One chip per picked value of a multi-select filter
  const listChips = (
    param: string,
    selected: string[],
    options: CatalogOption[] | null,
    set: (value: string[] | null) => void,
  ) => {
    for (const value of selected) {
      chips.push({
        key: `${param}-${value}`,
        label: labelOf(options, value),
        clear: () => {
          const next = selected.filter((x) => x !== value);
          set(next.length ? next : null);
        },
      });
    }
  };

  if (activeCategory) {
    // A route's category isn't a removable filter
    if (!fixedCategory) {
      chips.push({
        key: "category",
        label: activeCategory.name,
        clear: () => selectCategory(null),
      });
    }

    listChips(
      TYPE_PARAM,
      (fieldFilters[TYPE_PARAM] as string[]) ?? [],
      activeCategory.types.map((type) => ({
        value: type.key,
        label: type.name,
      })),
      (v) => setFieldFilters({ [TYPE_PARAM]: v }),
    );

    for (const field of getCategoryFilterFields(activeCategory)) {
      const value = fieldFilters[field.key];
      switch (field.type) {
        case "select":
        case "multiselect":
          listChips(field.key, (value as string[]) ?? [], field.options, (v) =>
            setFieldFilters({ [field.key]: v }),
          );
          break;
        case "bool":
          if (value) {
            chips.push({
              key: field.key,
              label: field.label,
              clear: () => setFieldFilters({ [field.key]: null }),
            });
          }
          break;
        case "text":
          if (value) {
            chips.push({
              key: field.key,
              label: `${field.label}: ${value}`,
              clear: () => setFieldFilters({ [field.key]: null }),
            });
          }
          break;
        case "number":
        case "unit_number": {
          const min = (fieldFilters[minParam(field.key)] as number | null) ?? null;
          const max = (fieldFilters[maxParam(field.key)] as number | null) ?? null;
          if (min == null && max == null) break;
          const picked =
            field.type === "unit_number"
              ? ((fieldFilters[unitParam(field.key)] as string) ??
                field.units?.[0]?.value)
              : undefined;
          const unit =
            field.units?.find((u) => u.value === picked)?.label ?? picked;
          chips.push({
            key: field.key,
            label: `${field.label}: ${formatRange(min, max)}${unit ? ` ${unit}` : ""}`,
            clear: () =>
              setFieldFilters({
                [minParam(field.key)]: null,
                [maxParam(field.key)]: null,
              }),
          });
          break;
        }
      }
    }
  }

  // Ids that aren't a city of this country get no chip
  const city = cities.find((c) => c.id === filters.city_id);
  if (city) {
    chips.push({
      key: "city_id",
      label: city.name,
      clear: () => setFilters({ city_id: null }),
    });
  }
  chips.push(...listingChips);
  // These two only filter inside a category
  listChips(
    "condition",
    activeCategory ? filters.condition : [],
    commonFields.find((f) => f.key === "condition")?.options ?? null,
    (v) => setFilters({ condition: v }),
  );
  if (activeCategory && filters.negotiable) {
    chips.push({
      key: "negotiable",
      label:
        commonFields.find((f) => f.key === "negotiable")?.label ??
        "negotiable",
      clear: () => setFilters({ negotiable: null }),
    });
  }

  return chips;
}
