"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import type { Listing } from "@/constants/marketplace";
import ListingCard from "@/components/reusable/listing-card";
import { eyebrow } from "./section";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";

const sorts = ["recommended", "price_asc", "price_desc", "newest"] as const;

// A store shows at most this many featured collections
const MAX_COLLECTIONS = 3;

const click = { history: "push", scroll: false } as const;
const typing = { history: "replace", scroll: false } as const;

// Filters only write the URL; the store's listings API will return the
// matching listings
const parsers = {
  category: parseAsString.withDefault("").withOptions(click),
  collection: parseAsString.withDefault("").withOptions(click),
  karat: parseAsString.withDefault("").withOptions(click),
  sort: parseAsStringLiteral(sorts).withDefault("recommended").withOptions(click),
  q: parseAsString.withDefault("").withOptions(typing),
  min: parseAsInteger.withOptions(typing),
  max: parseAsInteger.withOptions(typing),
  wmin: parseAsInteger.withOptions(typing),
  wmax: parseAsInteger.withOptions(typing),
};

type RangeKey = "min" | "max" | "wmin" | "wmax";

// Radix Select items can't have an empty value: stands for "any karat"
const ANY = "any";

const fieldClass =
  "h-9.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-3 focus-visible:ring-[rgba(27,107,74,0.12)]";

const triggerClass =
  "rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm font-semibold text-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-[rgba(27,107,74,0.12)] data-[size=default]:h-9.5";

function chipClass(active: boolean) {
  return cn(
    "rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
    active
      ? "bg-[#1B6B4A] text-white"
      : "bg-[#F5EFE0] text-foreground hover:bg-[#EDE4CF]",
  );
}

export default function StoreProducts({
  storeName,
  listings,
  categories,
}: {
  storeName: string;
  listings: Listing[];
  // The catalog's store categories, names in the page's language
  categories: { key: string; name: string }[];
}) {
  const t = useTranslations("StoreProfile.products");
  const tSort = useTranslations("Browse.toolbar");
  const { label: currency } = useCurrency();
  const karats = useMetalRates().gold;
  const [params, setParams] = useQueryStates(parsers);

  // Tabs: the categories the store lists in. The mock listings don't use the
  // catalog's keys, so until the API lands every category shows, uncounted
  const counted = categories
    .map((c) => ({ ...c, count: listings.filter((l) => l.category === c.key).length }))
    .filter((c) => c.count > 0);
  const tabs: { key: string; name: string; count?: number }[] =
    counted.length > 0 ? counted : categories;

  // Featured collections: the store's featured pieces, grouped by type
  const byType = new Map<string, Listing[]>();
  for (const l of listings) {
    if (l.featured) byType.set(l.type, [...(byType.get(l.type) ?? []), l]);
  }
  const collections = [...byType].slice(0, MAX_COLLECTIONS);

  if (listings.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  const range = (key: RangeKey, label: string) => (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      aria-label={label}
      placeholder={label}
      value={params[key] ?? ""}
      onChange={(e) =>
        setParams({ [key]: e.target.value === "" ? null : Number(e.target.value) })
      }
      className={cn(fieldClass, "w-full min-w-0")}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {collections.length > 0 && (
        <div>
          <p className={eyebrow}>{t("collections")}</p>
          <ul className="mt-2 grid gap-3 sm:grid-cols-3">
            {collections.map(([type, items]) => {
              const active = params.collection === type;
              return (
                <li key={type}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setParams({ collection: active ? null : type })}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3 text-start transition-colors",
                      active
                        ? "border-[#1B6B4A] bg-[rgba(27,107,74,0.04)]"
                        : "border-[rgba(27,107,74,0.12)] hover:border-[rgba(27,107,74,0.35)]",
                    )}
                  >
                    <span className="flex -space-x-3 rtl:space-x-reverse">
                      {items.slice(0, 2).map((l) => (
                        <Image
                          key={l.id}
                          src={l.image}
                          alt=""
                          width={36}
                          height={36}
                          className="size-9 rounded-full border-2 border-white object-cover"
                        />
                      ))}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground">
                        {type}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {t("items", { count: items.length })}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div
        role="tablist"
        aria-label={t("categories")}
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {[{ key: "", name: t("all"), count: listings.length as number | undefined }, ...tabs].map(
          (tab) => {
            const active = params.category === tab.key;
            return (
              <button
                key={tab.key || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setParams({ category: tab.key || null })}
                className={cn(chipClass(active), "shrink-0 whitespace-nowrap")}
              >
                {tab.name}
                {tab.count !== undefined && (
                  <span className="opacity-70"> ({tab.count})</span>
                )}
              </button>
            );
          },
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">{t("search", { name: storeName })}</span>
          <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={params.q}
            onChange={(e) => setParams({ q: e.target.value || null })}
            placeholder={t("search", { name: storeName })}
            className={cn(fieldClass, "w-full ps-9")}
          />
        </label>
        <Select
          value={params.sort}
          onValueChange={(v) =>
            setParams({
              sort: v === "recommended" ? null : (v as (typeof sorts)[number]),
            })
          }
        >
          <SelectTrigger aria-label={t("sortBy")} className={cn(triggerClass, "sm:w-48")}>
            <SelectValue>{tSort(`sort.${params.sort}`)}</SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {sorts.map((option) => (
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
          <Select
            value={params.karat || ANY}
            onValueChange={(v) => setParams({ karat: v === ANY ? null : v })}
          >
            <SelectTrigger aria-label={t("karat")} className={cn(triggerClass, "w-full")}>
              <SelectValue>
                {karats.find((k) => k.karat === params.karat)?.label ?? t("anyKarat")}
              </SelectValue>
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
          <legend className="mb-1.5 text-xs font-semibold text-foreground">
            {t("price", { currency })}
          </legend>
          <div className="flex gap-2">
            {range("min", t("min"))}
            {range("max", t("max"))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-foreground">
            {t("weight")}
          </legend>
          <div className="flex gap-2">
            {range("wmin", t("min"))}
            {range("wmax", t("max"))}
          </div>
        </fieldset>
      </div>

      <p className="text-sm text-[#4A4840]" aria-live="polite">
        {t("items", { count: listings.length })}
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {listings.map((listing) => (
          <li key={listing.id} className="flex [&>article]:flex-1">
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>
    </div>
  );
}
