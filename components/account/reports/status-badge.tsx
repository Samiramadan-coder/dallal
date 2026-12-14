import { cn } from "@/lib/utils";

const COLORS: Record<string, string> = {
  open: "bg-[#fdf3d7] text-[#6B5418]",
  in_review: "bg-[#e6f0f7] text-[#1F4E72]",
  confirmed: "bg-[#0F4A31] text-white",
  dismissed: "bg-[#efece4] text-[#6b675c]",
};

export default function ReportStatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-[11px] font-bold", COLORS[status] ?? COLORS.dismissed)}>
      {label}
    </span>
  );
}
