import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useBrowseFilters } from "@/providers/browse-filters";
import { optionsFacet, rangeFacet, withCounts } from "@/lib/search-facets";
import { maxParam, minParam, unitParam } from "@/lib/catalog";
import type { CatalogField } from "@/types/catalog";
import CheckboxList from "./checkbox-list";
import { inputClass } from "./input-class";
import RangeInputs from "./range-inputs";
import Section from "./section";
import Toggle from "./toggle";

// One filter of the active category, drawn from its catalog field
export default function CategoryFieldFilter({ field }: { field: CatalogField }) {
  const t = useTranslations("Browse.filters");
  const { fieldFilters, setFieldFilters, facets } = useBrowseFilters();
  const options = optionsFacet(facets, field.key);

  switch (field.type) {
    case "select":
    case "multiselect":
      return (
        <Section title={field.label}>
          <CheckboxList
            options={withCounts(
              field.options ?? [],
              options,
              (fieldFilters[field.key] as string[]) ?? [],
            )}
            selected={(fieldFilters[field.key] as string[]) ?? []}
            onChange={(v) => setFieldFilters({ [field.key]: v })}
          />
        </Section>
      );

    case "bool":
      return (
        <div className="border-b border-[rgba(27,107,74,0.08)] py-2.5 last:border-0">
          <Toggle
            label={field.label}
            count={options?.values.find((v) => v.value === true)?.count}
            checked={!!fieldFilters[field.key]}
            onChange={(v) => setFieldFilters({ [field.key]: v || null })}
          />
        </div>
      );

    case "text":
      return (
        <Section title={field.label}>
          <input
            type="text"
            aria-label={field.label}
            value={(fieldFilters[field.key] as string) ?? ""}
            onChange={(e) =>
              setFieldFilters({ [field.key]: e.target.value || null })
            }
            className={inputClass}
          />
        </Section>
      );

    case "number":
    case "unit_number": {
      const units = field.type === "unit_number" ? (field.units ?? []) : [];
      const unit =
        (fieldFilters[unitParam(field.key)] as string) ?? units[0]?.value;
      const unitLabel = units.find((u) => u.value === unit)?.label ?? unit;
      const suffix = unitLabel ? ` (${unitLabel})` : "";
      const integer = field.validation?.integer === true;
      // The API counts in the base unit; show the bounds in the picked one
      const facet = rangeFacet(facets, field.key);
      const factor = units.find((u) => u.value === unit)?.factor ?? 1;
      const inUnit = (n: number | null) =>
        n === null ? null : +(n / factor).toFixed(2);

      return (
        <Section title={`${field.label}${suffix}`}>
          {units.length > 1 && (
            <div
              role="radiogroup"
              aria-label={field.label}
              className="mb-3 inline-flex rounded-lg bg-[rgba(27,107,74,0.06)] p-0.5"
            >
              {units.map((u) => {
                const active = u.value === unit;
                return (
                  <button
                    key={u.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setFieldFilters({
                        // The first unit is the default, so it stays out of the URL
                        [unitParam(field.key)]:
                          u.value === units[0].value ? null : u.value,
                      })
                    }
                    className={cn(
                      "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
                      active
                        ? "bg-[#1B6B4A] text-card-foreground shadow-sm"
                        : "text-[#4A4840] hover:text-[#1B6B4A]",
                    )}
                  >
                    {u.label}
                  </button>
                );
              })}
            </div>
          )}
          <RangeInputs
            min={(fieldFilters[minParam(field.key)] as number | null) ?? null}
            max={(fieldFilters[maxParam(field.key)] as number | null) ?? null}
            onMin={(v) => setFieldFilters({ [minParam(field.key)]: v })}
            onMax={(v) => setFieldFilters({ [maxParam(field.key)]: v })}
            minLabel={t("fieldMin", { label: `${field.label}${suffix}` })}
            maxLabel={t("fieldMax", { label: `${field.label}${suffix}` })}
            step={integer ? 1 : undefined}
            bounds={
              facet && { min: inUnit(facet.min), max: inUnit(facet.max) }
            }
          />
        </Section>
      );
    }

    default:
      return null;
  }
}
