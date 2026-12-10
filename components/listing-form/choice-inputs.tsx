"use client";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { controlClass } from "@/components/account/profile/styles";
import type { CatalogOption } from "@/types/catalog";

type A11y = { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string };

export function SelectInput({
  a11y,
  name,
  value,
  options,
  placeholder,
  onChange,
  onBlur,
  className,
}: {
  a11y: A11y;
  name: string;
  value: string;
  options: CatalogOption[];
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  className?: string;
}) {
  return (
    <Select name={name} value={value} onValueChange={onChange}>
      <SelectTrigger
        {...a11y}
        onBlur={onBlur}
        className={cn(controlClass, "w-full data-[size=default]:h-12", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// A multiselect drawn as chips
export function ChipsInput({
  a11y,
  value,
  options,
  onChange,
}: {
  a11y: A11y;
  value: string[];
  options: CatalogOption[];
  onChange: (value: string[]) => void;
}) {
  return (
    <div
      role="group"
      aria-labelledby={`${a11y.id}-label`}
      aria-describedby={a11y["aria-describedby"]}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const checked = value.includes(option.value);
        return (
          <label
            key={option.value}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
              checked
                ? "border-[#1B6B4A] bg-[#eef5f1] text-[#0F4A31]"
                : "border-[#dbe7e1] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
            )}
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={checked}
              onChange={() =>
                onChange(checked ? value.filter((v) => v !== option.value) : [...value, option.value])
              }
            />
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
