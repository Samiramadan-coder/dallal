"use client";

import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import ReviewSummary from "./review-summary";
import { StepHeading } from "./step-header";
import { useApplicationForm, useChangeAndRevalidate } from "./form";

// Step 5: the summary and the confirmation before sending
export default function ReviewStep(props: ComponentProps<typeof ReviewSummary>) {
  const t = useTranslations("StoreOpen.review");
  const {
    control,
    formState: { errors },
  } = useApplicationForm();
  const changeAndRevalidate = useChangeAndRevalidate();

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />
      <ReviewSummary {...props} />

      <p className="mt-6 rounded-xl bg-[#0B1F14] px-5 py-4 text-sm leading-relaxed text-white">
        {t("notice")}
      </p>

      <Controller
        control={control}
        name="confirm"
        render={({ field }) => (
          <div className="mt-5">
            <label htmlFor="confirm" className="flex cursor-pointer items-start gap-3">
              <Checkbox
                id="confirm"
                ref={field.ref}
                checked={field.value}
                onCheckedChange={(checked) =>
                  changeAndRevalidate("confirm", field.onChange)(checked === true)
                }
                aria-invalid={errors.confirm ? true : undefined}
                aria-describedby={errors.confirm ? "confirm-error" : undefined}
                className="mt-0.5 size-5"
              />
              <span className="text-sm text-[#1A1A14]">{t("confirm")}</span>
            </label>
            {errors.confirm && (
              <p id="confirm-error" role="alert" className="mt-2 text-[13px] text-[#B3261E]">
                {errors.confirm.message}
              </p>
            )}
          </div>
        )}
      />
    </>
  );
}
