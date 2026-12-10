import { getFormatter, getTranslations } from "next-intl/server";
import { Eye, Heart, ImageOff, MessageSquareQuote } from "lucide-react";

import { cn } from "@/lib/utils";
import { mediaUrl } from "@/lib/listing-media";
import type { Listing, ListingMode, ListingStatus } from "@/types/listing";
import { reasonParts } from "@/lib/listing-status";
import ListingActions from "./listing-actions";
import { SelectCheckbox } from "./bulk-selection";

const STATUS_STYLES: Record<ListingStatus, string> = {
  draft: "bg-[#F2EEE6] text-foreground/70",
  under_review: "bg-[#fbf5e6] text-[#8B6914]",
  rejected: "bg-[#fdf1ef] text-[#8C1D18]",
  active: "bg-[#e8f2ec] text-[#1B6B4A]",
  reserved: "bg-[#eaf0fb] text-[#1d4f9a]",
  paused: "bg-[#F2EEE6] text-foreground/70",
  expired: "bg-[#fdf1ef] text-[#8C1D18]",
  sold: "bg-[#1B6B4A] text-white",
};

// One of my listings: cover, title, price, status, how it's doing, why it's
// held back, and what can be done with it (without `canEdit`, read only)
export default async function ListingRow({
  listing,
  mode,
  basePath,
  canEdit,
  selectable = false,
}: {
  listing: Listing;
  mode: ListingMode;
  basePath: string;
  canEdit: boolean;
  // A checkbox for bulk actions (store mode)
  selectable?: boolean;
}) {
  const [t, format] = await Promise.all([getTranslations("MyListings"), getFormatter()]);
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium" });
  const cover = listing.media.find((media) => media.kind === "photo");
  const src = cover ? mediaUrl(cover.thumb_url ?? cover.url) : null;

  // Our wording for a known code, else the API's label, else the raw code
  const reasonText = (reason: Parameters<typeof reasonParts>[0]): string | null => {
    const { code, label } = reasonParts(reason);
    if (code && t.has(`reviewReasons.${code}`)) return t(`reviewReasons.${code}`);
    return label ?? code;
  };

  const notes: string[] = [];
  const rejected = listing.status === "rejected" ? reasonText(listing.reject_reason) : null;
  if (rejected) notes.push(t("notes.rejected", { reason: rejected }));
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
  if (listing.status === "reserved" && listing.reserved_until) {
    notes.push(t("notes.reserved", { date: date(listing.reserved_until) }));
  }
  if (listing.status === "active" && listing.expires_at) {
    notes.push(t("notes.expires", { date: date(listing.expires_at) }));
  }
  if (listing.status === "expired") notes.push(t("notes.expired"));
  if ((listing.quantity ?? 1) > 1) {
    notes.push(t("notes.quantity", { sold: listing.sold_quantity ?? 0, total: listing.quantity ?? 1 }));
  }

  return (
    <li className="flex flex-col gap-4 p-4 sm:flex-row">
      {selectable && (
        <div className="flex pt-1 sm:pt-7">
          <SelectCheckbox id={listing.id} label={listing.title} />
        </div>
      )}
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#efe8db] bg-[#faf7ef] text-[#b5b0a2]">
        {src ? (
          // Served by the API host; next/image isn't configured for it
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <ImageOff className="size-6" aria-hidden />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-foreground">{listing.title}</h3>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", STATUS_STYLES[listing.status])}>
            {listing.status_label}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {listing.category_name}
          {listing.city && ` · ${listing.city.name}`}
        </p>
        <p className="mt-1 font-bold text-[#0F4A31]">
          <span dir="ltr">{listing.price.formatted}</span>
          {listing.badge_label && (
            <span className="ms-2 text-xs font-semibold text-[#8A8678]">{listing.badge_label}</span>
          )}
        </p>

        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1">
            <Eye className="size-3.5" aria-hidden />
            {t("counts.views", { count: listing.counts.views })}
          </li>
          <li className="inline-flex items-center gap-1">
            <Heart className="size-3.5" aria-hidden />
            {t("counts.saves", { count: listing.counts.saves })}
          </li>
          <li className="inline-flex items-center gap-1">
            <MessageSquareQuote className="size-3.5" aria-hidden />
            {t("counts.offers", { count: listing.counts.offers })}
          </li>
        </ul>

        {notes.map((note) => (
          <p key={note} className="mt-2 text-sm text-[#4A4840]">
            {note}
          </p>
        ))}

        {canEdit && (
          <div className="mt-3">
            <ListingActions listing={listing} mode={mode} basePath={basePath} />
          </div>
        )}
      </div>
    </li>
  );
}
