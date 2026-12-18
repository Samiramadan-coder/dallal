import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export type DealStep = { key: string; label: string; done: boolean };

// A deal's steps in order: done, then the current one, then the rest
export default function StepList({ steps, className }: { steps: DealStep[]; className?: string }) {
  const current = steps.findIndex((step) => !step.done);

  return (
    <ol className={cn("flex flex-wrap gap-x-6 gap-y-2", className)}>
      {steps.map((step, index) => (
        <li
          key={step.key}
          aria-current={index === current ? "step" : undefined}
          className={cn(
            "flex items-center gap-2 text-xs font-semibold",
            step.done || index === current ? "text-[#0F4A31]" : "text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "flex size-4 items-center justify-center rounded-full border",
              step.done
                ? "border-[#0F4A31] bg-[#0F4A31] text-white"
                : index === current
                  ? "border-[#C9A24D]"
                  : "border-[#c9c4b6]",
            )}
          >
            {step.done && <Check className="size-3" aria-hidden />}
          </span>
          {step.label}
        </li>
      ))}
    </ol>
  );
}
