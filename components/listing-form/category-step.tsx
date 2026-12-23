"use client";

import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { cn } from "@/lib/utils";
import CategoryIcon from "@/components/reusable/category-icon";
import { labelClass } from "@/components/account/profile/styles";
import type { CatalogCategory } from "@/types/catalog";
import { useListingForm, useListingValues, useListingWizard } from "./context";
import MerchantOnlyNotice from "./merchant-only-notice";
import { StepHeading } from "./step-header";
import { errorClass, hintClass } from "./styles";

const chip = (checked: boolean) =>
  cn(
    "inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
    checked
      ? "border-[#1B6B4A] bg-[#eef5f1] text-[#0F4A31]"
      : "border-[#dbe7e1] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
  );

// Step 1: the category (the seller's market only) and its sub-type
export default function CategoryStep({
  categories,
  onPick,
}: {
  categories: CatalogCategory[];
  // A new category brings its own fields
  onPick: (key: string) => void;
}) {
  const t = useTranslations("ListingForm.category");
  const {
    control,
    clearErrors,
    formState: { errors },
  } = useListingForm();
  const values = useListingValues();
  const { mode } = useListingWizard();
  const picked = categories.find((category) => category.key === values.category);
  // A store lists in both markets: two groups. Anyone else has one
  const groups =
    mode === "store"
      ? (["merchant", "individual_market"] as const)
          .map((audience) => ({
            audience,
            title: t(audience === "merchant" ? "merchantGroup" : "marketGroup"),
            items: categories.filter((category) => category.audience === audience),
          }))
          .filter((group) => group.items.length)
      : [{ audience: "all", title: null, items: categories }];

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />
      {mode === "personal" && <MerchantOnlyNotice />}

      <fieldset aria-describedby={errors.category ? "category-error" : undefined}>
        <legend className="sr-only">{t("title")}</legend>
        {groups.map((group) => (
        <div key={group.audience} className="mb-6 last:mb-0">
        {group.title && <h3 className="mb-3 text-sm font-bold text-[#4A4840]">{group.title}</h3>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {group.items.map((category) => {
            const checked = category.key === values.category;
            return (
              <label
                key={category.key}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
                  checked
                    ? "border-[#1B6B4A] bg-[#eef5f1]"
                    : "border-[#e8e2d6] bg-white hover:bg-[#faf7ef]",
                )}
              >
                <input
                  type="radio"
                  name="category"
                  value={category.key}
                  checked={checked}
                  onChange={() => onPick(category.key)}
                  className="sr-only"
                />
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f5efe1] text-[#8a6d1f]">
                  <CategoryIcon icon={category.icon} className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-[#1A1A14]">{category.name}</span>
                  <span className={cn(hintClass, "mt-0.5 block")}>
                    {category.pricing_mode === "live" ? t("livePrice") : t("fixedPrice")}
                    {category.always_review || category.market_rule?.requires_review
                      ? ` · ${t("reviewed")}`
                      : ""}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        </div>
        ))}
        {errors.category && (
          <p id="category-error" role="alert" className={cn(errorClass, "mt-2")}>
            {errors.category.message}
          </p>
        )}
      </fieldset>

      {picked && picked.types.length > 0 && (
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <fieldset
              className="mt-8"
              aria-describedby={errors.type ? "type-error" : undefined}
            >
              <legend className={labelClass}>{t("type")}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {picked.types.map((type) => (
                  <label key={type.key} className={chip(field.value === type.key)}>
                    <input
                      type="radio"
                      name={field.name}
                      value={type.key}
                      checked={field.value === type.key}
                      onChange={() => {
                        field.onChange(type.key);
                        clearErrors("type");
                      }}
                      className="sr-only"
                    />
                    {type.name}
                  </label>
                ))}
              </div>
              {errors.type && (
                <p id="type-error" role="alert" className={cn(errorClass, "mt-2")}>
                  {errors.type.message}
                </p>
              )}
            </fieldset>
          )}
        />
      )}
    </>
  );
}
