"use client";

import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateStore } from "@/lib/my-store-actions";
import SettingsCard from "@/components/account/settings/settings-card";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass, submitClass } from "@/components/account/profile/styles";
import type { StoreSettings, StoreUpdate } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";

type Values = {
  name: { ar: string; en: string };
  slug: string;
  founded_year: string;
  delivers_in_country: boolean;
  buys_gold: boolean;
};

const toggleClass =
  "flex items-center justify-between gap-4 rounded-xl border border-[#efe8db] p-4";

// The store's names, page address, founding year, delivery and whether it
// buys gold (gets sell requests). Only the
// changed fields are sent; the API checks them (422 per field)
export default function ProfileForm({
  settings,
  countryName,
}: {
  settings: StoreSettings;
  countryName: string;
}) {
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
      name: { ar: settings.names.ar ?? "", en: settings.names.en ?? "" },
      slug: settings.slug,
      founded_year: settings.founded_year ? String(settings.founded_year) : "",
      delivers_in_country: settings.delivers_in_country,
      buys_gold: settings.buys_gold ?? false,
    },
  });

  async function onSubmit(values: Values) {
    const update: StoreUpdate = {};
    if (dirtyFields.name) update.name = { ar: values.name.ar.trim(), en: values.name.en.trim() };
    if (dirtyFields.slug) update.slug = values.slug.trim().toLowerCase();
    if (dirtyFields.founded_year) {
      update.founded_year = values.founded_year ? Number(values.founded_year) : null;
    }
    if (dirtyFields.delivers_in_country) update.delivers_in_country = values.delivers_in_country;
    if (dirtyFields.buys_gold) update.buys_gold = values.buys_gold;

    const ok = handle(await updateStore(update), (fieldErrors) => {
      for (const [field, message] of Object.entries(fieldErrors)) {
        setError(field as keyof Values, { message });
      }
    });
    if (ok) reset(values);
  }

  return (
    <SettingsCard title={t("profile.title")} description={t("profile.description")}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          {(["ar", "en"] as const).map((lang) => (
            <LabeledField
              key={lang}
              id={`name.${lang}`}
              label={t(`profile.name.${lang}`)}
              error={errors.name?.[lang]}
              labelClassName={labelClass}
            >
              <Input
                {...register(`name.${lang}`)}
                {...fieldA11yProps(`name.${lang}`, errors.name?.[lang])}
                dir={lang === "ar" ? "rtl" : "ltr"}
                className={controlClass}
              />
            </LabeledField>
          ))}

          <LabeledField
            id="slug"
            label={t("profile.slug")}
            error={errors.slug}
            labelClassName={labelClass}
          >
            <Input
              {...register("slug")}
              {...fieldA11yProps("slug", errors.slug)}
              dir="ltr"
              autoCapitalize="none"
              spellCheck={false}
              className={controlClass}
            />
            <p className="text-xs text-muted-foreground">{t("profile.slugHint")}</p>
          </LabeledField>

          <LabeledField
            id="founded_year"
            label={t("profile.foundedYear")}
            error={errors.founded_year}
            labelClassName={labelClass}
          >
            <Input
              {...register("founded_year")}
              {...fieldA11yProps("founded_year", errors.founded_year)}
              type="number"
              inputMode="numeric"
              min={1800}
              max={new Date().getFullYear()}
              className={controlClass}
            />
          </LabeledField>
        </div>

        <label className={`mt-5 ${toggleClass}`}>
          <span className="text-sm font-semibold text-foreground">
            {t("profile.delivers", { country: countryName })}
          </span>
          <Controller
            control={control}
            name="delivers_in_country"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </label>

        <label className={`mt-3 ${toggleClass}`}>
          <span className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-foreground">{t("profile.buysGold")}</span>
            <span className="text-xs text-muted-foreground">{t("profile.buysGoldHint")}</span>
          </span>
          <Controller
            control={control}
            name="buys_gold"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </label>

        {isDirty && (
          <div className="mt-6 flex justify-end">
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
