import { ArrowUp, Pin, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { BoostPrice, BoostType } from "@/types/boost";

const ICONS = { bump: ArrowUp, featured: Sparkles, pinned: Pin } as const satisfies Record<BoostType, unknown>;

// One boost to pick in the dialog: what it does, how long, its price and
// what it costs in plan credits
export default function BoostOption({
  boost,
  selected,
  showCredits,
  onSelect,
}: {
  boost: BoostPrice;
  selected: boolean;
  // Stores only: individuals have no plan credits
  showCredits: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("Boost");
  const Icon = ICONS[boost.type];

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 rounded-xl border bg-white p-3.5 text-start transition-colors",
        selected ? "border-[#1B6B4A] bg-[#f1f7f3] ring-1 ring-[#1B6B4A]" : "border-[#e2d9c6] hover:bg-[#faf7f0]",
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[#9A7B22]">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-bold text-foreground">{boost.label}</span>
          <span dir="ltr" className="font-bold text-foreground">
            {boost.price.formatted}
          </span>
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{boost.effect}</span>
        <span className="mt-1.5 block text-xs font-semibold text-[#4A4840]">
          {boost.duration_days === null ? t("once") : t("days", { n: boost.duration_days })}
          {showCredits && ` · ${t("credits", { count: boost.credits })}`}
        </span>
      </span>
    </button>
  );
}
