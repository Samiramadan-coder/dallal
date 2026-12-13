"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Flag, Share2 } from "lucide-react";

import SaveButton from "@/components/reusable/save-button";

import WhatsAppIcon from "./whatsapp-icon";

const item =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 font-medium text-[#4A4840] transition-colors hover:bg-[#F0EADB]";

// Save, copy the link, share on WhatsApp and report
export default function SecondaryActions({
  listingId,
  url,
  shareHref,
  onReport,
}: {
  listingId: string;
  url: string;
  // A WhatsApp link carrying the title and the page's address
  shareHref: string;
  onReport: () => void;
}) {
  const t = useTranslations("ListingPage.actions");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("linkCopied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-1 border-t border-[#EFE9D8] pt-3 text-sm">
      <SaveButton label={t("save")} labels={{ save: t("saveShort"), saved: t("saved") }} listingId={listingId} />
      <button type="button" onClick={copy} className={item}>
        <Share2 className="size-4" aria-hidden />
        {t("copyLink")}
      </button>
      <a href={shareHref} target="_blank" rel="noopener noreferrer" className={item}>
        <WhatsAppIcon className="size-4" />
        {t("share")}
      </a>
      <button type="button" onClick={onReport} className={item}>
        <Flag className="size-4" aria-hidden />
        {t("report")}
      </button>
    </div>
  );
}
