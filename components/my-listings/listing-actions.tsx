"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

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
import BoostDialog from "@/components/boost/boost-dialog";
import type { BoostContext } from "@/types/boost";
import type { Listing, ListingMode } from "@/types/listing";
import MarkSoldDialog from "./mark-sold-dialog";
import { useListingResult } from "./use-listing-result";

const small =
  "inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#e2d9c6] bg-white px-3.5 text-sm font-semibold text-foreground hover:bg-[#f7f4ee] disabled:cursor-not-allowed disabled:opacity-50";

// The buttons that fit the listing's status. Deleting asks first; marking
// sold asks how many when there's more than one; Boost opens its options
export default function ListingActions({
  listing,
  mode,
  basePath,
  boost,
}: {
  listing: Listing;
  mode: ListingMode;
  // The listings page; edit is {basePath}/{id}/edit
  basePath: string;
  // Prices and credits for the Boost dialog; without them there's no Boost
  boost: BoostContext | null;
}) {
  const t = useTranslations("MyListings.actions");
  const handle = useListingResult(mode);
  const [pending, startTransition] = useTransition();
  const [dialog, setDialog] = useState<"delete" | "markSold" | "boost" | null>(null);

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
    boost: () => setDialog("boost"),
    delete: () => setDialog("delete"),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actionsFor(listing.status)
        .filter((action) => action !== "boost" || boost)
        .map((action) => {
          // A rejected listing is edited to be sent again
          const label = action === "edit" && listing.status === "rejected" ? t("resubmit") : t(action);
          return action === "edit" ? (
            <Link key={action} href={`${basePath}/${listing.id}/edit`} className={small}>
              {label}
            </Link>
          ) : (
            <button
              key={action}
              type="button"
              disabled={pending}
              onClick={direct[action]}
              className={cn(small, action === "boost" && "border-[#cfe3d7] text-[#1B6B4A]")}
            >
              {label}
            </button>
          );
        })}

      {dialog === "boost" && boost && (
        <BoostDialog listing={listing} mode={mode} context={boost} onClose={() => setDialog(null)} />
      )}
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
