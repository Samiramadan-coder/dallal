"use client";

import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import FileField from "./file-field";
import { StepHeading } from "./step-header";
import { useApplicationForm, useApplicationValues } from "./form";

// Step 3: the owner, or someone the owner authorised (with a letter)
export default function AuthorisationStep() {
  const t = useTranslations("StoreOpen.authorisation");
  const { control, clearErrors } = useApplicationForm();
  const { is_owner } = useApplicationValues();

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />
      <Controller
        control={control}
        name="is_owner"
        render={({ field }) => (
          <RadioGroup
            value={field.value}
            onValueChange={(next) => {
              field.onChange(next);
              clearErrors("authorisation_letter");
            }}
            aria-label={t("title")}
            className="gap-3"
          >
            {(["1", "0"] as const).map((option) => {
              const key = option === "1" ? "owner" : "authorised";
              const checked = field.value === option;
              return (
                <label
                  key={option}
                  htmlFor={`is_owner_${option}`}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors",
                    checked
                      ? "border-[#1B6B4A] bg-[#eef5f1]"
                      : "border-[#e8e2d6] bg-white hover:bg-[#faf7ef]",
                  )}
                >
                  <span>
                    <span className="block text-sm font-bold text-[#1A1A14]">
                      {t(`${key}.title`)}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#4A4840]">
                      {t(`${key}.body`)}
                    </span>
                  </span>
                  <RadioGroupItem id={`is_owner_${option}`} value={option} />
                </label>
              );
            })}
          </RadioGroup>
        )}
      />

      {is_owner === "0" && (
        <div className="mt-5">
          <FileField name="authorisation_letter" label={t("letter")} kind="document" />
        </div>
      )}
    </>
  );
}
