import { cn } from "@/lib/utils";

const COLORS: Record<string, string> = {
  pending: "bg-[#fdf3d7] text-[#6B5418]",
  held: "bg-[#efece4] text-[#6b675c]",
  accepted: "bg-[#0F4A31] text-white",
  rejected: "bg-[#fdf1ef] text-[#8C1D18]",
  withdrawn: "bg-[#efece4] text-[#6b675c]",
  expired: "bg-[#efece4] text-[#6b675c]",
};

export default function OfferStatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-[11px] font-bold", COLORS[status] ?? COLORS.expired)}>
      {label}
    </span>
  );
}
