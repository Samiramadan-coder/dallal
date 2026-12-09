"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/hook/use-currency";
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

const click = { history: "push", scroll: false } as const;
const typing = { history: "replace", scroll: false } as const;

// Filters only write the URL; the store's listings API will return the
// matching listings
const parsers = {
  type: parseAsString.withDefault("").withOptions(click),
  sort: parseAsStringLiteral(sorts).withDefault("recommended").withOptions(click),
  q: parseAsString.withDefault("").withOptions(typing),
  min: parseAsInteger.withOptions(typing),
  max: parseAsInteger.withOptions(typing),
};

const fieldClass =
  "h-9.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-3 focus-visible:ring-[rgba(27,107,74,0.12)]";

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
}: {
  storeName: string;
  listings: Listing[];
}) {
  const t = useTranslations("StoreProfile.products");
  const tSort = useTranslations("Browse.toolbar");
  const { label: currency } = useCurrency();
  const [params, setParams] = useQueryStates(parsers);

  // The store's product types, with their listings
  const byType = new Map<string, Listing[]>();
  for (const l of listings) byType.set(l.type, [...(byType.get(l.type) ?? []), l]);
  const types = [...byType];
  const collections = types.filter(([, items]) => items.some((l) => l.featured));

  if (listings.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {collections.length > 0 && (
        <div>
          <p className={eyebrow}>{t("collections")}</p>
          <ul className="mt-2 flex gap-3 overflow-x-auto pb-1">
            {collections.map(([type, items]) => (
              <li key={type} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setParams({ type })}
                  className="flex w-68 items-center gap-3 rounded-xl border border-[rgba(27,107,74,0.12)] p-3 text-start transition-colors hover:border-[rgba(27,107,74,0.35)]"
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
            ))}
          </ul>
        </div>
      )}

      <div role="group" aria-label={t("types")} className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={!params.type}
          onClick={() => setParams({ type: null })}
          className={chipClass(!params.type)}
        >
          {t("all")} <span className="opacity-70">({listings.length})</span>
        </button>
        {types.map(([type, items]) => (
          <button
            key={type}
            type="button"
            aria-pressed={params.type === type}
            onClick={() => setParams({ type })}
            className={chipClass(params.type === type)}
          >
            {type} <span className="opacity-70">({items.length})</span>
          </button>
        ))}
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
          <SelectTrigger
            aria-label={t("sortBy")}
            className="rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 text-sm font-semibold text-foreground focus-visible:border-[#1B6B4A] focus-visible:ring-[rgba(27,107,74,0.12)] data-[size=default]:h-9.5 sm:w-48"
          >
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

      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold text-foreground">
          {t("price", { currency })}
        </legend>
        <div className="flex max-w-sm gap-2">
          {(["min", "max"] as const).map((key) => (
            <input
              key={key}
              type="number"
              inputMode="numeric"
              min={0}
              aria-label={t(key)}
              placeholder={t(key)}
              value={params[key] ?? ""}
              onChange={(e) =>
                setParams({
                  [key]: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className={cn(fieldClass, "w-full min-w-0")}
            />
          ))}
        </div>
      </fieldset>

      <p className="text-sm text-[#4A4840]" aria-live="polite">
        {t("items", { count: listings.length })}
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => (
          <li key={listing.id} className="flex [&>article]:flex-1">
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>
    </div>
  );
}
