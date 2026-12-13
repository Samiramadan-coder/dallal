import { BadgeCheck, CircleHelp } from "lucide-react";

import { cn } from "@/lib/utils";

// Prayer beads: whether the material is confirmed by a lab certificate. The
// label comes translated from the API
export default function MaterialChip({
  status,
  label,
  className,
}: {
  status: string | null | undefined;
  label: string;
  className?: string;
}) {
  const certified = status === "certified";
  const Icon = certified ? BadgeCheck : CircleHelp;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold",
        certified
          ? "border-[#BFDFCB] bg-[#E4F2E9] text-[#17653F]"
          : "border-[#E6CF8C] bg-[#FBF3DA] text-[#6B5210]",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
