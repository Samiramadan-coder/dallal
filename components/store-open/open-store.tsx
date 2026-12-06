"use client";

import { useState } from "react";
import { Camera, FileText, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { useIdentityGate } from "@/providers/identity-gate";
import type { City } from "@/types/global";
import ApplicationWizard from "./application-wizard";

const NEEDS = [
  { key: "licence", icon: FileText },
  { key: "location", icon: MapPin },
  { key: "storefront", icon: Camera },
] as const;

// What to have ready, then the application. Starting needs a verified ID
// (the API answers 403 kyc_required otherwise)
export default function OpenStore({
  countryCode,
  countryName,
  cities,
  categories,
}: {
  countryCode: string;
  countryName: string;
  cities: City[];
  categories: { key: string; name: string }[];
}) {
  const t = useTranslations("StoreOpen");
  const locale = useLocale();
  const heading = headingFont(locale);
  const { requireIdentity } = useIdentityGate();
  const [started, setStarted] = useState(false);

  if (started) {
    return (
      <ApplicationWizard
        countryCode={countryCode}
        countryName={countryName}
        cities={cities}
        categories={categories}
        onCancel={() => setStarted(false)}
      />
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A24D]">
        {t("eyebrow")}
      </p>
      <h1
        className={cn(
          heading,
          "mt-3 text-balance text-4xl font-bold leading-tight text-[#1A1A14] md:text-5xl",
        )}
      >
        {t("title")}
      </h1>
      <p className="mt-4 text-pretty text-base leading-relaxed text-[#4A4840]">
        {t("description")}
      </p>

      <ul className="mt-8 space-y-3">
        {NEEDS.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex items-start gap-4 rounded-2xl border border-[#efe8db] bg-white p-5"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5ecd8] text-[#B08A35]">
              <Icon className="size-4.5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className={cn(heading, "text-lg font-bold text-[#1A1A14]")}>
                {t(`needs.${key}.title`)}
              </h2>
              <p className="mt-0.5 text-sm leading-relaxed text-[#4A4840]">
                {t(`needs.${key}.body`)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 rounded-xl bg-[#0B1F14] px-5 py-4 text-sm text-white">
        {t("trial")}
      </p>

      <button
        type="button"
        onClick={() => requireIdentity(() => setStarted(true), "store")}
        className="mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0F4A31] px-10 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] sm:w-auto sm:min-w-80"
      >
        {t("start")}
      </button>
    </div>
  );
}
