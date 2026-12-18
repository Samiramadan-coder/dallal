"use client";

import { useTranslations } from "next-intl";

import { Textarea } from "@/components/ui/textarea";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { MAX_DESCRIPTION, MAX_LOGO_BYTES } from "@/lib/store-application";
import FileField from "./file-field";
import { useApplicationForm, useApplicationValues } from "./form";

// Optional (DH-138): published with the store on approval, and editable
// later from the store profile
export default function StoreProfileFields() {
  const t = useTranslations("StoreOpen.store");
  const {
    register,
    formState: { errors },
  } = useApplicationForm();
  const { description } = useApplicationValues();

  return (
    <fieldset className="mt-6 rounded-xl border border-[#e8e2d6] p-4 sm:p-5">
      <legend className="px-1.5 text-sm font-bold text-[#1A1A14]">{t("profile")}</legend>
      <p className="-mt-1 mb-5 text-xs text-[#8A8678]">{t("profileHint")}</p>

      <div className="space-y-5">
        <LabeledField
          id="description"
          label={t("about")}
          error={errors.description}
          labelClassName={labelClass}
        >
          <Textarea
            {...register("description")}
            {...fieldA11yProps("description", errors.description)}
            dir="auto"
            rows={3}
            maxLength={MAX_DESCRIPTION}
            placeholder={t("aboutPlaceholder")}
            className={`${controlClass} h-auto min-h-24 py-3`}
          />
          <p className="text-end text-xs text-[#8A8678]" aria-live="polite">
            {t("aboutCount", { count: description.length, max: MAX_DESCRIPTION })}
          </p>
        </LabeledField>

        <FileField
          name="logo"
          label={t("logo")}
          kind="image"
          maxBytes={MAX_LOGO_BYTES}
          hint={t("logoHint")}
        />
        <FileField
          name="cover"
          label={t("cover")}
          kind="image"
          shape="wide"
          hint={t("coverHint")}
        />
      </div>
    </fieldset>
  );
}
