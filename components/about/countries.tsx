import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import Image from "@/components/reusable/app-image";
import { Link } from "@/i18n/navigation";
import { getCountries } from "@/lib/api/global";
import { cn } from "@/lib/utils";

import Band from "./band";

// The countries the site serves (from the API), then the way to reach us
export default async function Countries({ white }: { white: boolean }) {
  const [locale, t, countries] = await Promise.all([
    getLocale(),
    getTranslations("About"),
    getCountries(),
  ]);

  return (
    <Band title={t("countries")} white={white} locale={locale}>
      <ul className="flex flex-wrap gap-3">
        {countries.map((c) => (
          <li
            key={c.code}
            className={cn(
              "flex items-center gap-2 rounded-full border px-4 py-2 text-sm",
              c.status === "live"
                ? "border-[#cdbf9a] bg-[#f9f6ef] text-foreground"
                : "border-[#ece6da] text-muted-foreground",
            )}
          >
            <Image src={c.flag} alt="" width={18} height={12} className="h-3 w-4.5 rounded-xs object-cover" />
            {c.name}
            {c.status !== "live" && (
              <span className="text-[10px] font-bold uppercase">{t("soon")}</span>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
        <Link href="/get-verified" className="flex items-center gap-1.5 font-semibold text-[#1B6B4A] hover:underline">
          {t("verification")}
          <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
        <p className="text-muted-foreground">
          {t("questions")}{" "}
          <Link href="/support" className="font-semibold text-[#1B6B4A] hover:underline">
            {t("contact")}
          </Link>
        </p>
      </div>
    </Band>
  );
}
