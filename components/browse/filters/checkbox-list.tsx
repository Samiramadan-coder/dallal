import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogOption } from "@/types/catalog";
import Count from "./count";

// Multi-select checkboxes; `onChange` gets null when nothing is picked
export default function CheckboxList({
  options,
  selected,
  onChange,
}: {
  options: (CatalogOption & { count?: number })[];
  selected: string[];
  onChange: (value: string[] | null) => void;
}) {
  const toggle = (value: string) => {
    const next = selected.includes(value)
      ? selected.filter((x) => x !== value)
      : [...selected, value];
    onChange(next.length ? next : null);
  };

  return (
    <div className="flex flex-col">
      {options.map((option) => {
        const checked = selected.includes(option.value);
        return (
          <label
            key={option.value}
            className="group flex cursor-pointer items-center gap-2.5 py-1.5"
          >
            <span
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                checked
                  ? "border-[#1B6B4A] bg-[#1B6B4A] text-white"
                  : "border-[rgba(27,107,74,0.3)] group-hover:border-[#1B6B4A]",
              )}
            >
              {checked && <Check className="size-3" strokeWidth={3} />}
            </span>
            <input
              type="checkbox"
              className="sr-only"
              checked={checked}
              onChange={() => toggle(option.value)}
            />
            <span className="flex-1 text-sm text-[#4A4840]">
              {option.label}{" "}
            </span>
            {option.count !== undefined && <Count value={option.count} />}
          </label>
        );
      })}
    </div>
  );
}
