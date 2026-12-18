import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { inputClass } from "./input-class";

function parseNumber(value: string) {
  if (value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export default function RangeInputs({
  min,
  max,
  onMin,
  onMax,
  minLabel,
  maxLabel,
  step,
  bounds,
}: {
  min: number | null;
  max: number | null;
  onMin: (value: number | null) => void;
  onMax: (value: number | null) => void;
  minLabel: string;
  maxLabel: string;
  step?: number;
  // Lowest and highest of the matches, shown while the input is empty
  bounds?: { min: number | null; max: number | null };
}) {
  const t = useTranslations("Browse.filters");

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        placeholder={bounds?.min?.toString() ?? t("min")}
        aria-label={minLabel}
        value={min ?? ""}
        onChange={(e) => onMin(parseNumber(e.target.value))}
        className={cn(inputClass, "min-w-0 flex-1")}
      />
      <span className="text-muted-foreground">–</span>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        placeholder={bounds?.max?.toString() ?? t("max")}
        aria-label={maxLabel}
        value={max ?? ""}
        onChange={(e) => onMax(parseNumber(e.target.value))}
        className={cn(inputClass, "min-w-0 flex-1")}
      />
    </div>
  );
}
