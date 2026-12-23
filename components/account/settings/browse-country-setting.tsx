"use client";

import Image from "@/components/reusable/app-image";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { Country } from "@/types/global";
import { useSelectedCountry } from "@/hook/use-selected-country";
import SettingsCard, {
  optionActiveClass,
  optionClass,
  optionIdleClass,
} from "./settings-card";

// The country whose listings and prices the user browses. It's the URL's
// country, remembered in a cookie, same as the header's country picker.
// TODO: also save it on the account once the API accepts it (POST /me
// ignores browse_country for now)
export default function BrowseCountrySetting({
  countries,
}: {
  countries: Country[];
}) {
  const t = useTranslations("Settings.browseCountry");
  const { selected, select, isLive, pending } = useSelectedCountry(countries);

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <div
        role="radiogroup"
        aria-label={t("title")}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {countries.map((country) => {
          const live = isLive(country);
          const active = country.code === selected?.code;
          return (
            <button
              key={country.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={!live || pending}
              onClick={() => select(country)}
              className={cn(
                optionClass,
                "justify-start",
                active ? optionActiveClass : optionIdleClass,
                !live && "opacity-55 hover:border-[#e5dece]",
              )}
            >
              {country.flag && (
                <Image
                  src={country.flag}
                  alt=""
                  width={20}
                  height={14}
                  className="h-3.5 w-5 shrink-0 rounded-xs object-cover"
                />
              )}
              <span className="min-w-0 flex-1 truncate text-start">
                {country.name}
              </span>
              {active && <Check className="size-4 shrink-0" />}
              {!live && (
                <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                  {t("comingSoon")}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </SettingsCard>
  );
}
