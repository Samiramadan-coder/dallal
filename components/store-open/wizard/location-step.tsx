"use client";

import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import type { City } from "@/types/global";
import LocationMap from "../location-map";
import FileField from "./file-field";
import { StepHeading } from "./step-header";
import { useApplicationForm, useApplicationValues } from "./form";

// Somewhere sensible when the country has no cities (Dubai)
const DEFAULT_CENTER = { lat: 25.2048, lng: 55.2708 };

// Step 4: the shop's pin, address and storefront photo
export default function LocationStep({ cities }: { cities: City[] }) {
  const t = useTranslations("StoreOpen.location");
  const {
    control,
    register,
    setValue,
    clearErrors,
    formState: { errors },
  } = useApplicationForm();
  const { city_id, lat, lng } = useApplicationValues();
  const city = cities.find((c) => String(c.id) === city_id) ?? cities[0];

  return (
    <>
      <StepHeading title={t("title")} description={t("description")} />
      <fieldset className="rounded-xl border border-[#e8e2d6] p-4 sm:p-5">
        <legend className="flex items-center gap-1.5 px-1.5 text-sm font-bold text-[#1A1A14]">
          <MapPin className="size-4 text-[#C9A24D]" aria-hidden />
          {t("mainShop")}
        </legend>

        <div className="space-y-5">
          <div>
            <Controller
              control={control}
              name="lat"
              render={({ field }) => (
                <LocationMap
                  // Opens on the chosen city until a pin is placed
                  key={city_id}
                  value={lat !== null && lng !== null ? { lat, lng } : null}
                  fallback={city ? { lat: city.lat, lng: city.lng } : DEFAULT_CENTER}
                  onChange={(point) => {
                    field.onChange(point.lat);
                    // lng has no control of its own
                    setValue("lng", point.lng);
                    clearErrors("lat");
                  }}
                />
              )}
            />
            {errors.lat && (
              <p role="alert" className="mt-1 text-[13px] text-[#B3261E]">
                {errors.lat.message}
              </p>
            )}
          </div>

          <LabeledField
            id="address"
            label={t("address")}
            error={errors.address}
            labelClassName={labelClass}
          >
            <Input
              {...register("address")}
              {...fieldA11yProps("address", errors.address)}
              autoComplete="street-address"
              className={controlClass}
            />
            <p className="text-xs text-[#8A8678]">{t("addressHint")}</p>
          </LabeledField>

          <FileField
            name="storefront"
            label={t("storefront")}
            kind="photo"
            hint={t("storefrontHint")}
          />
        </div>
      </fieldset>
    </>
  );
}
