"use client";

import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import type { City } from "@/types/global";
import ChipGroup from "./chip-group";
import { StepHeading } from "./step-header";
import StoreProfileFields from "./store-profile-fields";
import { useApplicationForm, useChangeAndRevalidate, type Category } from "./form";

// Step 1: names, city, what the store sells, VAT; then the optional profile
export default function StoreStep({
  countryName,
  cities,
  categories,
}: {
  countryName: string;
  cities: City[];
  categories: Category[];
}) {
  const t = useTranslations("StoreOpen");
  const {
    control,
    register,
    formState: { errors },
  } = useApplicationForm();
  const changeAndRevalidate = useChangeAndRevalidate();

  return (
    <>
      <StepHeading title={t("store.title")} description={t("store.description")} />
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        <LabeledField
          id="name_ar"
          label={t("store.nameAr")}
          error={errors.name_ar}
          labelClassName={labelClass}
        >
          <Input
            {...register("name_ar")}
            {...fieldA11yProps("name_ar", errors.name_ar)}
            dir="rtl"
            lang="ar"
            className={controlClass}
          />
        </LabeledField>
        <LabeledField
          id="name_en"
          label={t("store.nameEn")}
          error={errors.name_en}
          labelClassName={labelClass}
        >
          <Input
            {...register("name_en")}
            {...fieldA11yProps("name_en", errors.name_en)}
            dir="ltr"
            lang="en"
            className={controlClass}
          />
        </LabeledField>

        <LabeledField id="country" label={t("store.country")} labelClassName={labelClass}>
          <Input id="country" value={countryName} readOnly className={controlClass} />
        </LabeledField>
        <LabeledField
          id="city_id"
          label={t("store.city")}
          error={errors.city_id}
          labelClassName={labelClass}
        >
          <Controller
            control={control}
            name="city_id"
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value}
                onValueChange={changeAndRevalidate("city_id", field.onChange)}
              >
                <SelectTrigger
                  {...fieldA11yProps("city_id", errors.city_id)}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className={`${controlClass} w-full data-[size=default]:h-12`}
                >
                  <SelectValue placeholder={t("store.cityPlaceholder")} />
                </SelectTrigger>
                <SelectContent position="popper">
                  {cities.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </LabeledField>

        <div className="sm:col-span-2">
          <Controller
            control={control}
            name="categories"
            render={({ field }) => (
              <ChipGroup
                id="categories"
                label={t("store.categories")}
                options={categories}
                value={field.value}
                onChange={changeAndRevalidate("categories", field.onChange)}
                error={errors.categories?.message}
              />
            )}
          />
        </div>

        <LabeledField
          id="vat_number"
          label={t("store.vat")}
          error={errors.vat_number}
          labelClassName={labelClass}
          className="sm:col-span-2"
        >
          <Input
            {...register("vat_number")}
            {...fieldA11yProps("vat_number", errors.vat_number)}
            inputMode="numeric"
            dir="ltr"
            className={`${controlClass} rtl:text-end`}
          />
          <p className="text-xs text-[#8A8678]">{t("store.vatHint")}</p>
        </LabeledField>
      </div>

      <StoreProfileFields />
    </>
  );
}
