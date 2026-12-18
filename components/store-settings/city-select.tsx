"use client";

import { useTranslations } from "next-intl";
import { LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { City } from "@/types/global";
import { asFieldError } from "./use-store-action";

// The store country's cities
export default function CitySelect({
  cities,
  value,
  onChange,
  error,
}: {
  cities: City[];
  value: string;
  onChange: (cityId: string) => void;
  error?: string;
}) {
  const t = useTranslations("Dashboard.storeSettings.branches.form");

  return (
    <LabeledField id="city_id" label={t("city")} error={asFieldError(error)} labelClassName={labelClass}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id="city_id"
          aria-invalid={error ? true : undefined}
          className={`${controlClass} w-full data-[size=default]:h-12`}
        >
          <SelectValue placeholder={t("selectCity")} />
        </SelectTrigger>
        <SelectContent position="popper">
          {cities.map((city) => (
            <SelectItem key={city.id} value={String(city.id)}>
              {city.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </LabeledField>
  );
}
