"use client";

import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Plan } from "@/types/plans";
import { cardFeatures } from "@/constants/packages";
import { useFeatureText } from "./feature-value";

// Feature bullets of a plan card; features it doesn't include are struck out
export default function PlanFeatures({ plan, dark }: { plan: Plan; dark: boolean }) {
  const t = useTranslations("Packages");
  const text = useFeatureText();

  return (
    <ul
      className={cn(
        "flex flex-col gap-2.5 border-t p-7 pt-5",
        dark ? "border-[rgba(255,255,255,0.1)]" : "border-[rgba(27,107,74,0.1)]",
      )}
    >
      {cardFeatures.map(({ feature, plan: valueOf }) => {
        const value = valueOf(plan);
        const off = value === false;
        const Icon = off ? X : Check;
        return (
          <li
            key={feature}
            className={cn("flex items-start gap-2.5 text-sm", off && "opacity-45")}
          >
            <Icon
              className={cn(
                "mt-0.5 size-4 shrink-0",
                off
                  ? dark
                    ? "text-[rgba(245,240,232,0.5)]"
                    : "text-muted-foreground"
                  : dark
                    ? "text-primary"
                    : "text-[#1B6B4A]",
              )}
            />
            <span
              className={cn(
                dark ? "text-[rgba(245,240,232,0.85)]" : "text-[#4A4840]",
                off && "line-through",
              )}
            >
              {t(`features.${feature}`)}
              {typeof value !== "boolean" && (
                <>
                  {" "}
                  <span
                    className={cn(
                      "font-semibold",
                      dark ? "text-[#E8D5A0]" : "text-foreground",
                    )}
                  >
                    {text(value)}
                  </span>
                </>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
