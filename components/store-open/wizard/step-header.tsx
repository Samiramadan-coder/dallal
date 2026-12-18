"use client";

import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { STEPS, type Step } from "@/lib/store-application";

export function StepHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const locale = useLocale();
  return (
    <div className="mb-6">
      <h2
        className={cn(
          headingFont(locale),
          "text-2xl font-bold text-[#1A1A14] md:text-3xl",
        )}
      >
        {title}
      </h2>
      <p className="mt-1 text-sm text-[#4A4840]">{description}</p>
    </div>
  );
}

// The bar of steps above the form
export function Progress({ step }: { step: Step }) {
  const t = useTranslations("StoreOpen.steps");
  const current = STEPS.indexOf(step);
  return (
    <ol aria-label={t("label")} className="mb-6 grid grid-cols-5 gap-2">
      {STEPS.map((key, index) => (
        <li key={key} aria-current={index === current ? "step" : undefined}>
          <span
            className={cn(
              "block h-1.5 rounded-full",
              index <= current ? "bg-[#1B6B4A]" : "bg-[#e6dfcd]",
            )}
          />
          <span
            className={cn(
              "mt-2 block truncate text-[11px] font-semibold sm:text-xs",
              index === current ? "text-[#1A1A14]" : "text-[#8A8678]",
            )}
          >
            {t(key)}
          </span>
        </li>
      ))}
    </ol>
  );
}
