"use client";

import { useState } from "react";
import { Download, Gem } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "@/i18n/navigation";
import { parseDownloadName, saveBlob } from "@/lib/download";
import { EXPORT_FORMATS, EXPORT_REPORTS, type AnalyticsRange } from "@/types/analytics";

const button =
  "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

// The period's file (Diamond VIP). `upgrade`: the owner's plan is known
// not to include it. Managers don't see the plan: the API answers 422
// plan_limit and its message is shown
export default function ExportMenu({ range, upgrade }: { range: AnalyticsRange; upgrade: boolean }) {
  const t = useTranslations("Dashboard.analytics.export");
  const [pending, setPending] = useState(false);

  if (upgrade) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8a6d1f]">
          <Gem className="size-3.5" aria-hidden />
          {t("diamondOnly")}
        </p>
        <Link href="/dashboard/billing" className={`${button} h-9 bg-[#C9A24D] text-[#071E14] hover:bg-[#b8943a]`}>
          {t("upgrade")}
        </Link>
      </div>
    );
  }

  async function download(report: string, format: string) {
    setPending(true);
    try {
      const query = new URLSearchParams({ range, report, format });
      const res = await fetch(`/api/analytics/export?${query}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.message ?? t("failed"));
        return;
      }
      const name = parseDownloadName(res.headers.get("content-disposition")) ?? `${report}-${range}.${format}`;
      saveBlob(await res.blob(), name);
    } catch {
      toast.error(t("failed"));
    } finally {
      setPending(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" disabled={pending} className={`${button} border border-[#e2d9c6] bg-white hover:border-[#1B6B4A]`}>
          {pending ? <Spinner /> : <Download className="size-4" aria-hidden />}
          {t("button")}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        {EXPORT_REPORTS.map((report, i) => (
          <div key={report}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="text-xs text-muted-foreground">{t(report)}</DropdownMenuLabel>
            {EXPORT_FORMATS.map((format) => (
              <DropdownMenuItem key={format} onSelect={() => download(report, format)}>
                {t(format)}
              </DropdownMenuItem>
            ))}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
