"use client";

import { useTransition } from "react";
import { Search } from "lucide-react";
import { debounce, parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { fieldClass } from "@/components/store-profile/store-product-filters";
import Spin from "@/components/motion/spin";

const params = {
  q: parseAsString.withDefault(""),
  page: parseAsInteger,
};

// The search of the listings page. It only writes ?q= (and goes back to the
// first page, keeping the status tab); the page renders again on the server
// with the API's matches
export default function ListingSearch() {
  const t = useTranslations("MyListings.search");
  const [pending, startTransition] = useTransition();
  const [{ q }, setParams] = useQueryStates(params, {
    shallow: false,
    scroll: false,
    history: "replace",
    startTransition,
  });

  return (
    <label className="relative mb-5 block">
      <span className="sr-only">{t("label")}</span>
      <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        defaultValue={q}
        onChange={(e) =>
          setParams({ q: e.target.value.trim() ? e.target.value : null, page: null }, { limitUrlUpdates: debounce(400) })
        }
        placeholder={t("placeholder")}
        className={cn(fieldClass, "h-11 w-full ps-9 pe-9")}
      />
      {pending && (
        <Spin className="absolute top-1/2 inset-e-3 size-4 -translate-y-1/2 text-muted-foreground" />
      )}
    </label>
  );
}
