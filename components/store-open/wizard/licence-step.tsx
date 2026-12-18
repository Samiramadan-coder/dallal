"use client";

import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { LICENCE_ACTIVITIES } from "@/types/store";
import ChipGroup from "./chip-group";
import FileField from "./file-field";
import { StepHeading } from "./step-header";
import { useApplicationForm, useChangeAndRevalidate } from "./form";

// Step 2: the trade licence
export default function LicenceStep() {
  const t = useTranslations("StoreOpen.licence");
  const {
    control,
    register,
    formState: { errors },
  } = useApplicationForm();
  const changeAndRevalidate = useChangeAndRevalidate();
  const activityOptions = LICENCE_ACTIVITIES.map((key) => ({
    key,
    name: t(`activity.${key}`),
  }));

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FileField name="licence" label={t("file")} kind="document" />
        </div>

        <LabeledField
          id="licence_number"
          label={t("number")}
          error={errors.licence_number}
          labelClassName={labelClass}
        >
          <Input
            {...register("licence_number")}
            {...fieldA11yProps("licence_number", errors.licence_number)}
            dir="ltr"
            className={`${controlClass} rtl:text-end`}
          />
        </LabeledField>
        <LabeledField
          id="licence_authority"
          label={t("authority")}
          error={errors.licence_authority}
          labelClassName={labelClass}
        >
          <Input
            {...register("licence_authority")}
            {...fieldA11yProps("licence_authority", errors.licence_authority)}
            className={controlClass}
          />
        </LabeledField>
        <LabeledField
          id="licence_expires_at"
          label={t("expiry")}
          error={errors.licence_expires_at}
          labelClassName={labelClass}
        >
          <Input
            {...register("licence_expires_at")}
            {...fieldA11yProps("licence_expires_at", errors.licence_expires_at)}
            type="date"
            className={controlClass}
          />
        </LabeledField>

        <div className="sm:col-span-2">
          <Controller
            control={control}
            name="licence_activities"
            render={({ field }) => (
              <ChipGroup
                id="licence_activities"
                label={t("activities")}
                options={activityOptions}
                value={field.value}
                onChange={changeAndRevalidate("licence_activities", field.onChange)}
                error={errors.licence_activities?.message}
              />
            )}
          />
        </div>
      </div>
    </>
  );
}
