import { cn } from "@/lib/utils";

const COLORS: Record<string, string> = {
  open: "bg-[#fdf3d7] text-[#6B5418]",
  answered: "bg-[#e3f1e9] text-[#1B6B4A]",
  closed: "bg-[#efece4] text-[#6b675c]",
};

export default function TicketStatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-3 py-1 text-[11px] font-bold",
        COLORS[status] ?? COLORS.closed,
      )}
    >
      {label}
    </span>
  );
}
