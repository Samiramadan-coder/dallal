"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Pause, Pencil, Play, RefreshCw, Send, Tag, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import {
  deleteListing,
  markListingSold,
  pauseListing,
  publishListing,
  renewListing,
  resumeListing,
} from "@/lib/listing-actions";
import { actionsFor, type ListingAction } from "@/lib/listing-status";
import ConfirmDialog from "@/components/store-team/confirm-dialog";
import type { Listing, ListingMode } from "@/types/listing";
import MarkSoldDialog from "./mark-sold-dialog";
import { useListingResult } from "./use-listing-result";

const small =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#e2d9c6] bg-white px-2.5 text-xs font-semibold hover:bg-[#f3ede1] disabled:cursor-not-allowed disabled:opacity-50";

const ICONS = { edit: Pencil, publish: Send, pause: Pause, resume: Play, renew: RefreshCw, markSold: Tag, delete: Trash2 };

// The buttons that fit the listing's status. Deleting asks first; marking
// sold asks how many when there's more than one
export default function ListingActions({
  listing,
  mode,
  basePath,
}: {
  listing: Listing;
  mode: ListingMode;
  // The listings page; edit is {basePath}/{id}/edit
  basePath: string;
}) {
  const t = useTranslations("MyListings.actions");
  const handle = useListingResult(mode);
  const [pending, startTransition] = useTransition();
  const [dialog, setDialog] = useState<"delete" | "markSold" | null>(null);

  function run(action: () => ReturnType<typeof deleteListing>) {
    startTransition(async () => {
      if (handle(await action())) setDialog(null);
    });
  }

  const direct: Partial<Record<ListingAction, () => void>> = {
    publish: () => run(() => publishListing(mode, listing.id)),
    pause: () => run(() => pauseListing(mode, listing.id)),
    resume: () => run(() => resumeListing(mode, listing.id)),
    renew: () => run(() => renewListing(mode, listing.id)),
    markSold: () => setDialog("markSold"),
    delete: () => setDialog("delete"),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actionsFor(listing.status).map((action) => {
        const Icon = ICONS[action];
        const content = (
          <>
            <Icon className="size-3.5" aria-hidden />
            {t(action)}
          </>
        );
        return action === "edit" ? (
          <Link key={action} href={`${basePath}/${listing.id}/edit`} className={small}>
            {content}
          </Link>
        ) : (
          <button
            key={action}
            type="button"
            disabled={pending}
            onClick={direct[action]}
            className={cn(small, action === "delete" && "text-[#B3261E]")}
          >
            {content}
          </button>
        );
      })}

      <ConfirmDialog
        open={dialog === "delete"}
        title={t("deleteTitle")}
        description={t("deleteDescription", { title: listing.title })}
        confirmLabel={t("delete")}
        pending={pending}
        onConfirm={() => run(() => deleteListing(mode, listing.id))}
        onClose={() => setDialog(null)}
      />
      {dialog === "markSold" && (
        <MarkSoldDialog
          open
          title={listing.title}
          available={listing.quantity_available}
          pending={pending}
          onConfirm={(quantity) => run(() => markListingSold(mode, listing.id, quantity))}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
