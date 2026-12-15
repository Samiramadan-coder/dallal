"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import ConfirmDialog from "@/components/store-team/confirm-dialog";
import { deleteAlert, updateAlert } from "@/lib/saved-search-actions";
import type { Alert, AlertFrequency } from "@/types/saved";
import RenameDialog from "./rename-dialog";
import { useAlertAction } from "./use-alert-action";

const frequencies: AlertFrequency[] = ["instant", "daily"];

const iconButton =
  "flex size-9 items-center justify-center rounded-lg border border-[#e2d9c6] text-muted-foreground transition-colors hover:bg-[#f7f4ee]";

export default function AlertRow({
  alert,
  title,
  summary,
}: {
  alert: Alert;
  title: string;
  // Country and filters
  summary: string;
}) {
  const t = useTranslations("Account.pages.alerts");
  const format = useFormatter();
  const { pending, run } = useAlertAction();
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null);
  const close = () => setDialog(null);
  const href = `/account/alerts/${alert.id}`;

  return (
    <li className="rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-4 md:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={href} className="truncate font-semibold text-foreground hover:text-[#1B6B4A]">
              {title}
            </Link>
            {!!alert.new_matches_count && (
              <span className="rounded-full bg-[#1B6B4A] px-2 py-0.5 text-[11px] font-bold text-white">
                {t("newMatches", { count: alert.new_matches_count })}
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-foreground">{summary}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("matches", { count: alert.matches_count })}
            {alert.last_sent_at &&
              ` · ${t("lastSent", {
                date: format.dateTime(new Date(alert.last_sent_at), { dateStyle: "medium" }),
              })}`}
          </p>
        </div>
        <Switch
          aria-label={t("active")}
          checked={alert.is_active}
          disabled={pending}
          onCheckedChange={(is_active) => run(() => updateAlert(alert.id, { is_active }))}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Select
          value={alert.frequency}
          disabled={pending}
          onValueChange={(frequency) =>
            run(() => updateAlert(alert.id, { frequency: frequency as AlertFrequency }))
          }
        >
          <SelectTrigger
            aria-label={t("frequency")}
            className="h-9 rounded-lg border-[#e2d9c6] bg-white px-3 text-sm data-[size=default]:h-9"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {frequencies.map((frequency) => (
              <SelectItem key={frequency} value={frequency}>
                {t(frequency)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Link href={href} className="text-sm font-semibold text-[#1B6B4A] hover:underline">
          {t("view")}
        </Link>
        <span className="ms-auto flex gap-2">
          <button type="button" aria-label={t("rename")} onClick={() => setDialog("rename")} className={iconButton}>
            <Pencil className="size-4" />
          </button>
          <button type="button" aria-label={t("delete")} onClick={() => setDialog("delete")} className={iconButton}>
            <Trash2 className="size-4" />
          </button>
        </span>
      </div>

      {dialog === "rename" && (
        <RenameDialog
          name={alert.name ?? ""}
          pending={pending}
          onClose={close}
          onSubmit={(name) => run(() => updateAlert(alert.id, { name }), close)}
        />
      )}
      <ConfirmDialog
        open={dialog === "delete"}
        title={t("deleteTitle", { name: title })}
        description={t("deleteDescription")}
        confirmLabel={t("delete")}
        pending={pending}
        onClose={close}
        onConfirm={() => run(() => deleteAlert(alert.id), close)}
      />
    </li>
  );
}
