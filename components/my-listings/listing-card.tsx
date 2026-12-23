import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { ImageOff, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { mediaUrl } from "@/lib/listing-media";
import BoostBadge from "@/components/boost/boost-badge";
import type { Boost, BoostContext } from "@/types/boost";
import type { Listing, ListingMode, ListingStatus } from "@/types/listing";
import { reasonParts } from "@/lib/listing-status";
import ListingActions from "./listing-actions";
import MaterialChip from "@/components/reusable/listing-card/material-chip";
import { SelectCheckbox } from "./bulk-selection";
import { availableUnits } from "@/lib/listing-units";

const STATUS_STYLES: Record<ListingStatus, string> = {
  draft: "bg-[#F2EEE6] text-foreground/70",
  under_review: "bg-[#fbf5e6] text-[#8B6914]",
  rejected: "bg-[#fde8e6] text-[#8C1D18]",
  active: "bg-[#e8f2ec] text-[#1B6B4A]",
  reserved: "bg-[#eaf0fb] text-[#1d4f9a]",
  paused: "bg-[#F2EEE6] text-foreground/70",
  expired: "bg-[#fdf1ef] text-[#8C1D18]",
  sold: "bg-[#1B6B4A] text-white",
};

// One of my listings, as a card: photo with its status, category, title,
// price, how it's doing, why it's held back, and what can be done with it
// (without `canEdit`, read only)
export default async function ListingCard({
  listing,
  mode,
  basePath,
  canEdit,
  selectable = false,
  boostContext = null,
  activeBoost,
}: {
  listing: Listing;
  mode: ListingMode;
  basePath: string;
  canEdit: boolean;
  // A checkbox for bulk actions (store mode)
  selectable?: boolean;
  // The Boost dialog's prices and credits; null hides the Boost button
  boostContext?: BoostContext | null;
  // The boost running on this listing now
  activeBoost?: Boost;
}) {
  const [t, format, locale] = await Promise.all([getTranslations("MyListings"), getFormatter(), getLocale()]);
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium" });
  const cover = listing.media.find((media) => media.kind === "photo");
  const src = cover ? mediaUrl(cover.url) : null;

  // Our wording for a known code, else the API's label, else the raw code
  const reasonText = (reason: Parameters<typeof reasonParts>[0]): string | null => {
    const { code, label } = reasonParts(reason);
    if (code && t.has(`reviewReasons.${code}`)) return t(`reviewReasons.${code}`);
    return label ?? code;
  };

  const rejected = listing.status === "rejected" ? reasonText(listing.reject_reason) : null;
  const notes: string[] = [];
  if (listing.status === "under_review") {
    const reasons = (listing.review_reasons ?? [])
      .map(reasonText)
      .filter((reason): reason is string => !!reason);
    // Joined to one string: message values must be text, not a list
    notes.push(
      reasons.length
        ? t("notes.reviewBecause", { reasons: format.list(reasons, { type: "conjunction" }).toString() })
        : t("notes.review"),
    );
  }
  if (listing.status === "paused" && listing.paused_reason_label) {
    notes.push(t("notes.paused", { reason: listing.paused_reason_label }));
  }
  if (listing.status === "reserved" && listing.reserved_until && (listing.quantity ?? 1) <= 1) {
    notes.push(t("notes.reserved", { date: date(listing.reserved_until) }));
  }
  if (listing.status === "active" && listing.expires_at) {
    notes.push(t("notes.expires", { date: date(listing.expires_at) }));
  }
  if (listing.status === "expired") notes.push(t("notes.expired"));
  // Several pieces (DH-164): buyers reserve some while others are left, so
  // the counts say more than one status
  const pieces = (listing.quantity ?? 1) > 1;
  const reservedUnits = listing.reserved_quantity ?? 0;
  if (pieces) {
    notes.push(
      t("notes.units", {
        available: availableUnits(listing),
        reserved: reservedUnits,
        sold: listing.sold_quantity ?? 0,
      }),
    );
  }
  const statusLabel =
    pieces && listing.status === "reserved" ? t("notes.reservedUnits", { count: reservedUnits }) : listing.status_label;

  const stats = [
    t("counts.views", { count: listing.counts.views }),
    t("counts.saves", { count: listing.counts.saves }),
    t("counts.offers", { count: listing.counts.offers }),
  ].join(" · ");

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-[#efe8db] bg-white shadow-[0_1px_2px_rgba(15,74,49,0.04)]">
      <div className="relative aspect-4/3 bg-[#f3efe6]">
        {src ? (
          // Served by the API host
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-[#b5b0a2]">
            <ImageOff className="size-8" aria-hidden />
          </div>
        )}
        <span
          className={cn(
            "absolute top-3 inset-s-3 rounded-full px-2.5 py-1 text-xs font-bold",
            STATUS_STYLES[listing.status],
          )}
        >
          {statusLabel}
        </span>
        {selectable && (
          <span className="absolute top-3 inset-e-3 flex size-8 items-center justify-center rounded-lg bg-white/95 shadow-sm">
            <SelectCheckbox id={listing.id} label={listing.title} />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-[11px] font-bold tracking-[0.12em] text-[#8A8678] uppercase">
          {listing.category_name}
          {listing.city && ` · ${listing.city.name}`}
        </p>
        <h3 className="mt-1.5 line-clamp-2 font-semibold text-foreground">{listing.title}</h3>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span dir="ltr" className={cn(headingFont(locale), "text-xl font-bold text-foreground")}>
            {/* A live draft without a weight has no price yet */}
            {listing.price?.formatted ?? t("noPrice")}
          </span>
          {listing.badge_label && (
            <span className="text-xs font-semibold text-[#8A8678]">{listing.badge_label}</span>
          )}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{stats}</p>
        {listing.material_status_label && (
          <MaterialChip
            status={listing.material_status}
            label={listing.material_status_label}
            className="mt-2 self-start"
          />
        )}

        {activeBoost && <BoostBadge boost={activeBoost} />}

        {rejected && (
          <div className="mt-4 flex gap-2.5 rounded-xl bg-[#fde8e6] p-3 text-sm leading-relaxed text-[#8C1D18]">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              <strong className="font-bold">{t("notes.rejectedTitle")}</strong> {rejected}
            </p>
          </div>
        )}
        {notes.map((note) => (
          <p key={note} className="mt-3 text-xs leading-relaxed text-[#4A4840]">
            {note}
          </p>
        ))}

        {canEdit && (
          <div className="mt-auto pt-5">
            <ListingActions listing={listing} mode={mode} basePath={basePath} boost={boostContext} />
          </div>
        )}
      </div>
    </li>
  );
}
