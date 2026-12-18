import { getLocale, getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";

// The API's tips, plus the one about codes it doesn't send
export default async function SafetyTips({ tips }: { tips: string[] }) {
  const [t, locale] = await Promise.all([getTranslations("ListingPage.safety"), getLocale()]);

  return (
    <section aria-labelledby="safety-title" className="rounded-2xl border border-[#E8E1D0] bg-white p-5">
      <h2 id="safety-title" className={cn(headingFont(locale), "flex items-center gap-2 text-lg font-bold")}>
        <ShieldCheck className="size-5 text-[#1B6B4A]" aria-hidden />
        {t("title")}
      </h2>
      <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-sm leading-relaxed text-[#4A4840] marker:text-[#C9A445]">
        {[...tips, t("noCodes")].map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  );
}
