"use client";

import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateStore } from "@/lib/my-store-actions";
import SettingsCard from "@/components/account/settings/settings-card";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { labelClass, submitClass } from "@/components/account/profile/styles";
import type { StoreSettings, StoreUpdate } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";
import TagsInput from "./tags-input";

type Values = {
  about: { ar: string; en: string };
  specialities: string[];
  brands: string[];
};

const textareaClass =
  "min-h-28 rounded-xl border-[#dbe7e1] bg-white px-4 py-3 text-[15px] shadow-none focus-visible:border-[#1B6B4A] focus-visible:ring-[#1B6B4A]/15";

// What the store says about itself on its page. Empty about texts clear it
export default function AboutForm({ settings }: { settings: StoreSettings }) {
  const t = useTranslations("Dashboard.storeSettings");
  const handle = useStoreAction();
  const {
    control,
    register,
    setError,
    reset,
    handleSubmit,
    formState: { errors, dirtyFields, isDirty, isSubmitting },
  } = useForm<Values>({
    values: {
      about: {
        ar: settings.about_i18n?.ar ?? "",
        en: settings.about_i18n?.en ?? "",
      },
      specialities: settings.specialities,
      brands: settings.brands,
    },
  });

  async function onSubmit(values: Values) {
    const update: StoreUpdate = {};
    if (dirtyFields.about) {
      const about = { ar: values.about.ar.trim(), en: values.about.en.trim() };
      update.about = about.ar || about.en ? about : null;
    }
    if (dirtyFields.specialities) update.specialities = values.specialities;
    if (dirtyFields.brands) update.brands = values.brands;

    const ok = handle(await updateStore(update), (fieldErrors) => {
      for (const [field, message] of Object.entries(fieldErrors)) {
        setError(field as keyof Values, { message });
      }
    });
    if (ok) reset(values);
  }

  return (
    <SettingsCard title={t("about.title")} description={t("about.description")}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["ar", "en"] as const).map((lang) => (
            <LabeledField
              key={lang}
              id={`about.${lang}`}
              label={t(`about.text.${lang}`)}
              error={errors.about?.[lang]}
              labelClassName={labelClass}
            >
              <Textarea
                {...register(`about.${lang}`)}
                {...fieldA11yProps(`about.${lang}`, errors.about?.[lang])}
                dir={lang === "ar" ? "rtl" : "ltr"}
                maxLength={2000}
                className={textareaClass}
              />
            </LabeledField>
          ))}
        </div>

        <Controller
          control={control}
          name="specialities"
          render={({ field }) => (
            <TagsInput
              id="specialities"
              label={t("about.specialities")}
              hint={t("about.tagsHint")}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="brands"
          render={({ field }) => (
            <TagsInput
              id="brands"
              label={t("about.brands")}
              hint={t("about.tagsHint")}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />

        {isDirty && (
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting} className={submitClass}>
              {isSubmitting && <Spinner />}
              {isSubmitting ? t("saving") : t("save")}
            </Button>
          </div>
        )}
      </form>
    </SettingsCard>
  );
}
