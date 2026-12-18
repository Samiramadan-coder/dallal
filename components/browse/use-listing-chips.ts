"use client";

import { useTranslations } from "next-intl";
import { useCurrency } from "@/hook/use-currency";
import { useBrowseFilters } from "@/providers/browse-filters";
import { formatRange } from "./format-range";
import type { Chip } from "./use-active-chips";

// Chips of the filters every listing has: price, seller, delivery and store
export function useListingChips() {
  const t = useTranslations("Browse");
  const { label: currency } = useCurrency();
  const { filters, setFilters, results } = useBrowseFilters();
  const { price_min, price_max, seller_type, delivery, store_id } = filters;
  const chips: Chip[] = [];

  if (price_min != null || price_max != null) {
    chips.push({
      key: "price",
      label: t("active.price", {
        range: formatRange(price_min, price_max),
        currency,
      }),
      clear: () => setFilters({ price_min: null, price_max: null }),
    });
  }
  if (seller_type) {
    chips.push({
      key: "seller_type",
      label: t(`filters.sellers.${seller_type}`),
      clear: () => setFilters({ seller_type: null }),
    });
  }
  if (delivery) {
    chips.push({
      key: "delivery",
      label: t("filters.delivery"),
      clear: () => setFilters({ delivery: null }),
    });
  }
  if (store_id != null) {
    // The name is only known from the store's own listings
    const name = results.find(
      (r) => r.seller.type === "store" && r.seller.id === store_id,
    )?.seller.name;
    chips.push({
      key: "store_id",
      label: t("active.store", { name: name ?? `#${store_id}` }),
      clear: () => setFilters({ store_id: null }),
    });
  }

  return chips;
}
