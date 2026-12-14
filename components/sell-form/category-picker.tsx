"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { CatalogCategory } from "@/types/catalog";
import FormSection from "./form-section";

export default function CategoryPicker({
  categories,
  value,
  onPick,
}: {
  categories: CatalogCategory[];
  value: string;
  onPick: (category: CatalogCategory) => void;
}) {
  const t = useTranslations("Sell.form.category");

  return (
    <FormSection title={t("title")} description={t("description")}>
      <div role="radiogroup" aria-label={t("title")} className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => {
          const checked = category.key === value;
          return (
            <label
              key={category.key}
              className={cn(
                "flex min-h-12 cursor-pointer items-center rounded-xl border px-4 text-sm font-bold transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.98] has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
                checked
                  ? "border-[#1B6B4A] bg-[#eef5f1] text-[#0F4A31]"
                  : "border-[#dbe7e1] bg-white text-foreground hover:border-[#e4d3a8] hover:bg-[#f7f4ee]",
              )}
            >
              <input
                type="radio"
                name="category"
                className="sr-only"
                checked={checked}
                onChange={() => onPick(category)}
              />
              {category.name}
            </label>
          );
        })}
      </div>
    </FormSection>
  );
}
