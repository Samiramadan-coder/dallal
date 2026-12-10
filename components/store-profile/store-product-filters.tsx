"use client";

import { Search } from "lucide-react";
import { debounce, useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import { DEFAULT_SORT, storeListingParams } from "@/lib/store-listing-params";
import { STORE_LISTING_SORTS, type StoreListingSort } from "@/types/listing";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RangeKey = "min" | "max" | "wmin" | "wmax";

// Radix Select items can't have an empty value: stands for "any karat"
const ANY = "any";
// Typing waits for a pause before asking the server again
const TYPING = { history: "replace", limitUrlUpdates: debounce(400) } as const;

export const fieldClass =
  "h-9.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-3 focus-visible:ring-[rgba(27,107,74,0.12)]";

const triggerClass =
  "rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm font-semibold text-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-[rgba(27,107,74,0.12)] data-[size=default]:h-9.5";

// Search, sort, karat, price and weight. They only write the URL (and go
// back to the first page); the page renders again with the API's matches
export default function StoreProductFilters({
  storeName,
  startTransition,
}: {
  storeName: string;
  startTransition: React.TransitionStartFunction;
}) {
  const t = useTranslations("StoreProfile.products");
  const tSort = useTranslations("Browse.toolbar");
  const { label: currency } = useCurrency();
  const karats = useMetalRates().gold;
  const [params, setParams] = useQueryStates(storeListingParams, {
    shallow: false,
    scroll: false,
    history: "push",
    startTransition,
  });

  const range = (key: RangeKey, label: string) => (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      aria-label={label}
      placeholder={label}
      defaultValue={params[key] ?? ""}
      onChange={(e) => setParams({ [key]: e.target.value === "" ? null : Number(e.target.value), page: null }, TYPING)}
      className={cn(fieldClass, "w-full min-w-0")}
    />
  );

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">{t("search", { name: storeName })}</span>
          <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            defaultValue={params.q}
            onChange={(e) => setParams({ q: e.target.value || null, page: null }, TYPING)}
            placeholder={t("search", { name: storeName })}
            className={cn(fieldClass, "w-full ps-9")}
          />
        </label>
        <Select
          value={params.sort}
          onValueChange={(v) => setParams({ sort: v === DEFAULT_SORT ? null : (v as StoreListingSort), page: null })}
        >
          <SelectTrigger aria-label={t("sortBy")} className={cn(triggerClass, "sm:w-48")}>
            <SelectValue>{tSort(`sort.${params.sort}`)}</SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {STORE_LISTING_SORTS.map((option) => (
              <SelectItem key={option} value={option}>
                {tSort(`sort.${option}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className="mb-1.5 text-xs font-semibold text-foreground">{t("karat")}</p>
          <Select value={params.karat || ANY} onValueChange={(v) => setParams({ karat: v === ANY ? null : v, page: null })}>
            <SelectTrigger aria-label={t("karat")} className={cn(triggerClass, "w-full")}>
              <SelectValue>{karats.find((k) => k.karat === params.karat)?.label ?? t("anyKarat")}</SelectValue>
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={ANY}>{t("anyKarat")}</SelectItem>
              {karats.map((k) => (
                <SelectItem key={k.karat} value={k.karat}>
                  {k.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-foreground">{t("price", { currency })}</legend>
          <div className="flex gap-2">
            {range("min", t("min"))}
            {range("max", t("max"))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-foreground">{t("weight")}</legend>
          <div className="flex gap-2">
            {range("wmin", t("min"))}
            {range("wmax", t("max"))}
          </div>
        </fieldset>
      </div>
    </>
  );
}
