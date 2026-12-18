import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";

// The seller's own words, as typed
export default async function Description({ text }: { text: string }) {
  const [t, locale] = await Promise.all([getTranslations("ListingPage"), getLocale()]);

  return (
    <section aria-labelledby="description-title">
      <h2 id="description-title" className={cn(headingFont(locale), "mb-3 text-xl font-bold")}>
        {t("description")}
      </h2>
      <p className="whitespace-pre-line rounded-2xl border border-[#E8E1D0] bg-white p-5 text-sm leading-relaxed text-[#4A4840]">
        {text}
      </p>
    </section>
  );
}
