"use client";

import { useTranslations } from "next-intl";
import { Controller, get, useFormContext, type FieldError } from "react-hook-form";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { isCityField, LONG_TEXT } from "@/lib/listing-form/fields";
import type { FieldValue, UnitInput } from "@/lib/listing-form/values";
import type { CatalogField as Field } from "@/types/catalog";
import type { City } from "@/types/global";
import { ChipsInput, SelectInput } from "./choice-inputs";
import { hintClass } from "./styles";
import UnitSwitch, { MAX_SWITCH_UNITS } from "./unit-switch";

// Bare keys can repeat across categories; the prefix keeps ids unique on
// the page
const idOf = (key: string) => `listing-${key}`;

// One catalog field, bound to attributes.<key> of the surrounding form (the
// listing form or the sell request form). Its error clears as soon as the
// value changes (the form checks again on submit)
export default function CatalogField({ field, cities }: { field: Field; cities: City[] }) {
  const t = useTranslations("ListingForm.fields");
  const {
    control,
    clearErrors,
    formState: { errors },
  } = useFormContext<{ attributes: Record<string, FieldValue> }>();

  const name = `attributes.${field.key}` as const;
  const id = idOf(field.key);
  const error = get(errors, name) as FieldError | undefined;
  const a11y = fieldA11yProps(id, error);
  const maxLength = field.validation?.max_length;
  const units = field.units ?? [];
  const options =
    field.options ??
    (isCityField(field) ? cities.map((city) => ({ value: String(city.id), label: city.name })) : []);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: input }) => {
        const value = input.value as FieldValue;
        const change = (next: FieldValue) => {
          input.onChange(next);
          if (error) clearErrors(name);
        };

        if (field.type === "bool") {
          return (
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#dbe7e1] bg-white px-4">
              <span className="text-[15px] text-[#1A1A14]">{field.label}</span>
              <Switch
                id={id}
                checked={value === true}
                onCheckedChange={change}
              />
            </label>
          );
        }

        let widget: React.ReactNode;
        switch (field.type) {
          case "select":
            widget = (
              <SelectInput
                a11y={a11y}
                name={name}
                value={String(value ?? "")}
                options={options}
                placeholder={t("choose")}
                onChange={change}
                onBlur={input.onBlur}
              />
            );
            break;
          case "multiselect":
            widget = (
              <ChipsInput a11y={a11y} value={(value as string[]) ?? []} options={options} onChange={change} />
            );
            break;
          case "unit_number": {
            const unit = value as UnitInput;
            widget = (
              <div className="flex gap-2">
                <Input
                  {...a11y}
                  ref={input.ref}
                  value={unit.value}
                  onChange={(e) => change({ ...unit, value: e.target.value })}
                  onBlur={input.onBlur}
                  inputMode="decimal"
                  dir="ltr"
                  className={cn(controlClass, "flex-1 rtl:text-end")}
                />
                {units.length <= MAX_SWITCH_UNITS ? (
                  <UnitSwitch
                    id={`${id}-unit`}
                    name={`${name}.unit`}
                    label={`${field.label}: ${t("units")}`}
                    value={unit.unit}
                    units={units}
                    onChange={(next) => change({ ...unit, unit: next })}
                  />
                ) : (
                  <SelectInput
                    a11y={{ id: `${id}-unit` }}
                    name={`${name}.unit`}
                    value={unit.unit}
                    options={units}
                    onChange={(next) => change({ ...unit, unit: next })}
                    className="w-28"
                  />
                )}
              </div>
            );
            break;
          }
          default: {
            const text = String(value ?? "");
            const props = {
              ...a11y,
              ref: input.ref,
              value: text,
              onBlur: input.onBlur,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(e.target.value),
            };
            widget =
              field.type === "text" && typeof maxLength === "number" && maxLength > LONG_TEXT ? (
                <Textarea {...props} rows={5} className={cn(controlClass, "h-auto py-3")} />
              ) : field.type === "number" ? (
                <Input {...props} inputMode="decimal" dir="ltr" className={cn(controlClass, "rtl:text-end")} />
              ) : (
                <Input {...props} type={field.type === "date" ? "date" : "text"} className={controlClass} />
              );
          }
        }

        return (
          <LabeledField
            id={id}
            label={field.label}
            required={field.required}
            error={error}
            labelClassName={labelClass}
          >
            {field.type === "multiselect" && <span id={`${id}-label`} className="sr-only">{field.label}</span>}
            {widget}
            {field.hidden_from_public && <p className={hintClass}>{t("private")}</p>}
          </LabeledField>
        );
      }}
    />
  );
}
