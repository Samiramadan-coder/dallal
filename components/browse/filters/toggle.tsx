import { cn } from "@/lib/utils";
import Count from "./count";

export default function Toggle({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-[#4A4840]">
        {label}{" "}
        {count !== undefined && <Count value={count} />}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-[#1B6B4A]" : "bg-[#D9D3C4]",
        )}
      >
        <span
          className={cn(
            "absolute inset-s-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-4 rtl:-translate-x-4",
          )}
        />
      </button>
    </div>
  );
}
