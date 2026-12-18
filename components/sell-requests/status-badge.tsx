import { cn } from "@/lib/utils";
import type { SellRequestStatus } from "@/types/sell-request";
import { PingDot } from "@/components/motion/dots";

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
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold",
        COLORS[status] ?? COLORS.expired,
      )}
    >
      {/* Still with the stores: a quiet live dot */}
      {status === "open" && (
        <span className="relative flex size-1.5" aria-hidden>
          <PingDot className="absolute inset-0 rounded-full bg-[#1B6B4A]" />
          <span className="relative size-1.5 rounded-full bg-[#1B6B4A]" />
        </span>
      )}
      {label}
    </span>
  );
}
