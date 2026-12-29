import RequestPhoto from "@/components/sell-requests/photo";
import { Link } from "@/i18n/navigation";

// One line of the overview's lists: a photo, what it is, and its amount
export default function WaitingRow({
  href,
  photo,
  title,
  note,
  badge,
  amount,
}: {
  href: string;
  photo?: string;
  title: string;
  note: string;
  badge?: string;
  amount?: string;
}) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-3 rounded-xl p-2 hover:bg-[#f9f6ef]">
        <RequestPhoto src={photo} alt="" className="size-12" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-foreground">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">{note}</span>
          {badge && <span className="block text-xs font-bold text-[#1B6B4A]">{badge}</span>}
        </span>
        {amount && <span className="shrink-0 text-sm font-bold text-[#0F4A31]">{amount}</span>}
      </Link>
    </li>
  );
}
