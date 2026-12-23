"use client";

import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { cn } from "@/lib/utils";
import { labelClass } from "@/components/account/profile/styles";
import { useListingForm } from "./context";
import { errorClass, hintClass } from "./styles";

const OPTIONS = ["fixed", "live"] as const;

// A store's silverware is priced at a fixed price or live (weight × the
// silver price)
export default function PricingSwitch({ error }: { error?: string }) {
  const t = useTranslations("ListingForm.price.switch");
  const { control, clearErrors } = useListingForm();

  return (
    <Controller
      control={control}
      name="pricing_mode"
      render={({ field }) => (
        <fieldset className="mb-6" aria-describedby={error ? "pricing-mode-error" : undefined}>
          <legend className={labelClass}>{t("label")}</legend>
          <div className="mt-2 flex gap-2">
            {OPTIONS.map((option) => (
              <label
                key={option}
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
                  field.value === option
                    ? "border-[#1B6B4A] bg-[#eef5f1] text-[#0F4A31]"
                    : "border-[#dbe7e1] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
                )}
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option}
                  checked={field.value === option}
                  onChange={() => {
                    field.onChange(option);
                    clearErrors("pricing_mode");
                  }}
                  className="sr-only"
                />
                {t(option)}
              </label>
            ))}
          </div>
          <p className={cn(hintClass, "mt-2")}>{t(`${field.value}Hint`)}</p>
          {error && (
            <p id="pricing-mode-error" role="alert" className={cn(errorClass, "mt-2")}>
              {error}
            </p>
          )}
        </fieldset>
      )}
    />
  );
}
