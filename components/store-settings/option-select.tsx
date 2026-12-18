"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type Option = { value: string; label: string };

// Radix Select can't hold an empty value, so "" (any) travels as this
const EMPTY = "__any__";

// A shadcn select over a plain list; an option with value "" stands for "any"
export default function OptionSelect({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  className = "h-12 w-full rounded-xl border-[#dbe7e1] bg-white px-3 text-[15px] data-[size=default]:h-12",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <Select value={value || EMPTY} onValueChange={(v) => onChange(v === EMPTY ? "" : v)}>
      <SelectTrigger id={id} aria-label={ariaLabel} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {options.map((o) => (
          <SelectItem key={o.value || EMPTY} value={o.value || EMPTY}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
