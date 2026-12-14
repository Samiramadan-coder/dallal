import { cn } from "@/lib/utils";
import type { SellRequestStatus } from "@/types/sell-request";

const COLORS: Record<SellRequestStatus, string> = {
  under_review: "bg-[#fdf3d7] text-[#6B5418]",
  open: "bg-[#e3f1ea] text-[#0F4A31]",
  offer_chosen: "bg-[#0F4A31] text-white",
  completed: "bg-[#e3f1ea] text-[#0F4A31]",
  rejected: "bg-[#fdf1ef] text-[#8C1D18]",
  expired: "bg-[#efece4] text-[#6b675c]",
  cancelled: "bg-[#efece4] text-[#6b675c]",
};

export default function StatusBadge({ status, label }: { status: SellRequestStatus; label: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-[11px] font-bold", COLORS[status] ?? COLORS.expired)}>
      {label}
    </span>
  );
}
