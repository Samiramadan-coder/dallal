"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { Spinner } from "@/components/ui/spinner";
import SettingsCard from "@/components/account/settings/settings-card";
import ConfirmDialog from "@/components/store-team/confirm-dialog";
import { noticeClass } from "@/components/listing-form/styles";
import { createListingsApiToken, revokeListingsApiToken } from "@/lib/listing-bulk-actions";

const button =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

// A token for the store's own system to manage its listings (Diamond VIP
// owners). There's no way to read the current one: it's shown once, when
// created, and a new one revokes the old
export default function ApiTokenCard({ eligible }: { eligible: boolean }) {
  const t = useTranslations("ListingTools.token");
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [dialog, setDialog] = useState<"create" | "revoke" | null>(null);
  const [isPending, startTransition] = useTransition();

  function create() {
    startTransition(async () => {
      const result = await createListingsApiToken();
      setDialog(null);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setToken(result.data.data.token);
      setCopied(false);
    });
  }

  function revoke() {
    startTransition(async () => {
      const result = await revokeListingsApiToken();
      setDialog(null);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setToken(null);
      toast.success(result.data.message ?? t("revoked"));
    });
  }

  async function copy() {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    setCopied(true);
  }

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      {!eligible ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#4A4840]">{t("diamondOnly")}</p>
          <Link href="/dashboard/billing" className={cn(button, "shrink-0 bg-[#1B6B4A] text-white hover:bg-[#155a3d]")}>
            {t("upgrade")}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {token && (
            <div className="flex flex-col gap-2">
              <p className={noticeClass}>{t("copyNow")}</p>
              <div className="flex items-center gap-2 rounded-xl border border-[#dbe7e1] bg-[#faf7ef] p-2">
                <code className="min-w-0 flex-1 truncate px-2 font-mono text-sm" dir="ltr">
                  {token}
                </code>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold shadow-sm hover:bg-[#f3ede1]"
                >
                  {copied ? <Check className="size-4 text-[#1B6B4A]" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                  {copied ? t("copied") : t("copy")}
                </button>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground">{t("scope")}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDialog("create")}
              disabled={isPending}
              className={cn(button, "bg-[#1B6B4A] text-white hover:bg-[#155a3d]")}
            >
              {isPending && dialog !== "revoke" ? <Spinner /> : <KeyRound className="size-4" aria-hidden />}
              {t("create")}
            </button>
            <button
              type="button"
              onClick={() => setDialog("revoke")}
              disabled={isPending}
              className={cn(button, "border border-[#e2d9c6] bg-white text-[#B3261E] hover:bg-[#fdf1ef]")}
            >
              {t("revoke")}
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={dialog === "create"}
        title={t("createTitle")}
        description={t("createDescription")}
        confirmLabel={t("create")}
        pending={isPending}
        onConfirm={create}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "revoke"}
        title={t("revokeTitle")}
        description={t("revokeDescription")}
        confirmLabel={t("revoke")}
        pending={isPending}
        onConfirm={revoke}
        onClose={() => setDialog(null)}
      />
    </SettingsCard>
  );
}
