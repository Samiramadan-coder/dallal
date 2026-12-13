import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import type { ListingSpec } from "@/lib/listing-display";

// The catalog's fields as a two-column table
export default async function Specs({ specs }: { specs: ListingSpec[] }) {
  if (!specs.length) return null;
  const [t, locale] = await Promise.all([getTranslations("ListingPage"), getLocale()]);
  // The bottom row has no divider: two cells of an even list, else one
  const lastRow = specs.length - (specs.length % 2 === 0 ? 2 : 1);

  return (
    <section aria-labelledby="specs-title">
      <h2 id="specs-title" className={cn(headingFont(locale), "mb-3 text-xl font-bold")}>
        {t("specs")}
      </h2>
      <dl className="grid overflow-hidden rounded-2xl border border-[#E8E1D0] bg-white sm:grid-cols-2">
        {specs.map((spec, i) => (
          <div
            key={spec.key}
            className={cn(
              "flex items-baseline justify-between gap-4 border-b border-[#EFE9D8] px-5 py-3 text-sm last:border-b-0",
              i >= lastRow && "sm:border-b-0",
            )}
          >
            <dt className="text-[#8A8678]">{spec.label}</dt>
            <dd className="text-end font-medium">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
