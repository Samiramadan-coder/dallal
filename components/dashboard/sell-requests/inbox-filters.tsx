"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { debounce, parseAsFloat, parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";

import RangeInputs from "@/components/browse/filters/range-inputs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CatalogOption } from "@/types/catalog";

// A category stores buy, with its karats (empty when it has none)
export type InboxCategory = { key: string; name: string; karats: CatalogOption[] };

const params = {
  category: parseAsString,
  karat: parseAsString,
  weight_min: parseAsFloat,
  weight_max: parseAsFloat,
  page: parseAsInteger,
};

// Radix Select has no empty item: this stands for "no filter"
const ALL = "all";
const triggerClass = "h-11 min-w-40 rounded-xl border-[#dbe7e1] bg-white px-3 text-sm data-[size=default]:h-11";

// Only writes the URL (and goes back to the first page); the page renders
// again on the server with what the API sends
export default function InboxFilters({ categories }: { categories: InboxCategory[] }) {
  const t = useTranslations("Dashboard.sellRequests.filters");
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useQueryStates(params, {
    shallow: false,
    scroll: false,
    history: "replace",
    startTransition,
  });
  const picked = categories.find((category) => category.key === query.category);
  // Without a category, the karats of every category, once each
  const karats = picked
    ? picked.karats
    : [...new Map(categories.flatMap((category) => category.karats).map((k) => [k.value, k])).values()];
  const active = Object.entries(query).some(([key, value]) => key !== "page" && value !== null);

  type Filters = Partial<{ category: string | null; karat: string | null; weight_min: number | null; weight_max: number | null }>;
  const set = (values: Filters, wait?: boolean) =>
    setQuery({ ...values, page: null }, wait ? { limitUrlUpdates: debounce(500) } : undefined);

  return (
    <div className="mb-5 flex flex-wrap items-end gap-3">
      <Select
        value={query.category ?? ALL}
        // A karat of another category no longer applies
        onValueChange={(value) => set({ category: value === ALL ? null : value, karat: null })}
      >
        <SelectTrigger aria-label={t("category")} className={triggerClass}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>{t("allCategories")}</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category.key} value={category.key}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {karats.length > 0 && (
        <Select value={query.karat ?? ALL} onValueChange={(value) => set({ karat: value === ALL ? null : value })}>
          <SelectTrigger aria-label={t("karat")} className={triggerClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value={ALL}>{t("allKarats")}</SelectItem>
            {karats.map((karat) => (
              <SelectItem key={karat.value} value={karat.value}>
                {karat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <fieldset className="w-56">
        <legend className="mb-1 text-xs font-semibold text-muted-foreground">{t("weight")}</legend>
        <RangeInputs
          min={query.weight_min}
          max={query.weight_max}
          onMin={(value) => set({ weight_min: value || null }, true)}
          onMax={(value) => set({ weight_max: value || null }, true)}
          minLabel={t("weightMin")}
          maxLabel={t("weightMax")}
        />
      </fieldset>

      {active && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => set({ category: null, karat: null, weight_min: null, weight_max: null })}
          className="h-11 cursor-pointer text-sm font-bold text-[#1B6B4A]"
        >
          {t("clear")}
        </Button>
      )}
      {pending && <Loader2 className="mb-3 size-4 animate-spin text-muted-foreground" aria-hidden />}
    </div>
  );
}
