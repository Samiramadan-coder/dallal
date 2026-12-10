"use client";

import { cn } from "@/lib/utils";
import type { CatalogUnit } from "@/types/catalog";

// A unit_number's unit (g / tola / oz) as a segmented switch beside the
// amount. catalog-field falls back to a select when there are more units
export const MAX_SWITCH_UNITS = 3;

export default function UnitSwitch({
  id,
  name,
  label,
  value,
  units,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  units: CatalogUnit[];
  onChange: (unit: string) => void;
}) {
  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      className="flex h-12 shrink-0 rounded-xl border border-[#dbe7e1] bg-[#f7f4ee] p-1"
    >
      {units.map((unit) => {
        const checked = unit.value === value;
        return (
          <label
            key={unit.value}
            className={cn(
              "flex min-w-12 cursor-pointer items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
              checked ? "bg-white text-[#0F4A31] shadow-sm" : "text-[#4A4840] hover:text-[#1A1A14]",
            )}
          >
            <input
              type="radio"
              name={name}
              value={unit.value}
              checked={checked}
              onChange={() => onChange(unit.value)}
              className="sr-only"
            />
            {unit.label}
          </label>
        );
      })}
    </div>
  );
}
