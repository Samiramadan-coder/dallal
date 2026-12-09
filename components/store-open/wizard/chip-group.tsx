import { cn } from "@/lib/utils";
import { labelClass } from "@/components/account/profile/styles";
import type { Category } from "./form";

// A checkbox drawn as a chip (categories, licence activities)
export default function ChipGroup({
  id,
  label,
  options,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  options: Category[];
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={labelClass}>{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value.includes(option.key);
          return (
            <label
              key={option.key}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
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
                  onChange(
                    checked
                      ? value.filter((key) => key !== option.key)
                      : [...value, option.key],
                  )
                }
              />
              {option.name}
            </label>
          );
        })}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-[13px] text-[#B3261E]"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
