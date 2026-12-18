"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { cancelClass } from "@/components/account/profile/styles";
import { Spinner } from "@/components/ui/spinner";
import { deleteBranch } from "@/lib/my-store-actions";
import SettingsCard from "@/components/account/settings/settings-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { City } from "@/types/global";
import type { ManagedBranch } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";
import BranchDialog from "./branch-dialog";

const STATUS_STYLE: Record<string, string> = {
  approved: "bg-[rgba(27,107,74,0.1)] text-[#1B6B4A]",
  pending_review: "bg-[#fbf5e6] text-[#8B6914]",
  rejected: "bg-[#fdecea] text-[#B3261E]",
};

const small =
  "inline-flex items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] px-3 py-1.5 text-xs font-semibold text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.06)]";

// Every branch with our team's review status; add, edit, delete (not the
// main shop). The plan's limit answers 422 plan_limit with an upgrade link
export default function BranchList({
  branches,
  cities,
}: {
  branches: ManagedBranch[];
  cities: City[];
}) {
  const t = useTranslations("Dashboard.storeSettings.branches");
  const handle = useStoreAction();
  const [pending, startTransition] = useTransition();
  // undefined: closed; null: a new branch
  const [editing, setEditing] = useState<ManagedBranch | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<ManagedBranch | null>(null);

  const title = (b: ManagedBranch) => b.name ?? (b.is_main ? t("main") : b.city.name);

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <ul className="flex flex-col gap-3">
        {branches.map((branch) => (
          <li key={branch.id} className="rounded-xl border border-[#efe8db] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">{title(branch)}</p>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" />
                  {branch.city.name} · {branch.address}
                </p>
                {branch.phone && (
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground" dir="ltr">
                    <Phone className="size-3.5 shrink-0" />
                    {branch.phone}
                  </p>
                )}
              </div>
              <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", STATUS_STYLE[branch.status] ?? "bg-black/5")}>
                {t.has(`status.${branch.status}`) ? t(`status.${branch.status}`) : branch.status}
              </span>
            </div>
            {branch.status === "rejected" && branch.reason && (
              <p className="mt-2 rounded-lg bg-[#fdecea] px-3 py-2 text-xs text-[#B3261E]">
                {t("rejectedReason", { reason: branch.reason })}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <button type="button" className={small} onClick={() => setEditing(branch)}>
                <Pencil className="size-3.5" />
                {t("edit")}
              </button>
              {!branch.is_main && (
                <button type="button" className={small} onClick={() => setDeleting(branch)}>
                  <Trash2 className="size-3.5" />
                  {t("delete")}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setEditing(null)}
        className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B6B4A] px-4 text-sm font-semibold text-white hover:bg-[#165a3e]"
      >
        <Plus className="size-4" />
        {t("add")}
      </button>

      {editing !== undefined && (
        <BranchDialog
          // A fresh form for each branch
          key={editing?.id ?? "new"}
          branch={editing}
          cities={cities}
          open
          onOpenChange={(open) => !open && setEditing(undefined)}
        />
      )}

      <Dialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="bg-white text-foreground">
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>
              {deleting && t("deleteConfirm", { name: title(deleting) })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className={cancelClass} onClick={() => setDeleting(null)}>
              {t("form.cancel")}
            </Button>
            <Button
              disabled={pending}
              className="bg-[#B3261E] text-white hover:bg-[#9a2019]"
              onClick={() =>
                startTransition(async () => {
                  if (deleting && handle(await deleteBranch(deleting.id))) setDeleting(null);
                })
              }
            >
              {pending && <Spinner />}
              {t("delete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </SettingsCard>
  );
}
