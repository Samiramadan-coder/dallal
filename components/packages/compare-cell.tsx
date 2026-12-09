"use client";

import { cn } from "@/lib/utils";
import { Check, Minus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FeatureValue } from "@/constants/packages";
import { TableCell } from "@/components/ui/table";
import { useFeatureText } from "./feature-value";

export type ColumnStyle = {
  color: string;
  text: string;
  check: string;
  highlight: boolean;
};

export const PERSONAL_STYLE: ColumnStyle = {
  color: "var(--muted-foreground)",
  text: "text-[#1B6B4A]",
  check: "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]",
  highlight: false,
};

const GOLD_STYLE: ColumnStyle = {
  color: "var(--primary)",
  text: "text-primary",
  check: "bg-primary/15 text-[#9A7B22]",
  highlight: true,
};

const VIP_STYLE: ColumnStyle = { ...PERSONAL_STYLE, color: "#0E9FB0" };

export const planStyle = (key: string) => (key === "gold" ? GOLD_STYLE : VIP_STYLE);

export const HIGHLIGHT_BG = "bg-primary/4";

// One cell of the comparison table: a tick, a dash or a value
export default function CompareCell({
  value,
  style,
}: {
  value: FeatureValue;
  style: ColumnStyle;
}) {
  const t = useTranslations("Packages.compare");
  const text = useFeatureText();

  return (
    <TableCell
      className={cn(
        "whitespace-normal px-4 py-3.5 text-center",
        style.highlight && HIGHLIGHT_BG,
      )}
    >
      {value === true ? (
        <span
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-full",
            style.check,
          )}
        >
          <Check className="size-3.5" strokeWidth={3} />
          <span className="sr-only">{t("included")}</span>
        </span>
      ) : value === false ? (
        <>
          <Minus className="mx-auto size-4 text-[#D4D0C8]" />
          <span className="sr-only">{t("notIncluded")}</span>
        </>
      ) : (
        <span className={cn("text-[13px] font-semibold", style.text)}>
          {text(value)}
        </span>
      )}
    </TableCell>
  );
}
