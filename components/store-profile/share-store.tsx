"use client";

import { toast } from "@/lib/toast";
import { QRCodeSVG } from "qrcode.react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { Copy, Share2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const noop = () => () => {};

// Share: a dialog with the store's link (copy, or the phone's share sheet)
// and a QR code to scan, e.g. printed at the counter. Both from the store
// API; the QR code is drawn here when the API has none
export default function ShareStore({
  name,
  url,
  qrUrl,
  className,
}: {
  name: string;
  url: string;
  qrUrl: string | null;
  className: string;
}) {
  const t = useTranslations("StoreProfile.actions");
  const canShare = useSyncExternalStore(noop, () => "share" in navigator, () => false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    toast.success(t("linkCopied"));
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          <Share2 className="size-4" />
          {t("share")}
        </button>
      </DialogTrigger>
      <DialogContent className="bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{t("shareTitle", { name })}</DialogTitle>
          <DialogDescription>{t("qrHint")}</DialogDescription>
        </DialogHeader>

        <div className="mx-auto rounded-xl border border-[rgba(27,107,74,0.15)] bg-white p-3">
          {qrUrl ? (
            // An SVG from the API: next/image doesn't optimise SVGs
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrUrl}
              alt={t("qrLabel", { name })}
              width={184}
              height={184}
              className="size-46"
            />
          ) : (
            <QRCodeSVG
              value={url}
              size={184}
              fgColor="#0A2A1C"
              marginSize={0}
              title={t("qrLabel", { name })}
            />
          )}
        </div>

        <div className="flex gap-2">
          <input
            readOnly
            dir="ltr"
            value={url}
            aria-label={t("link")}
            onFocus={(e) => e.target.select()}
            className="h-9.5 min-w-0 flex-1 rounded-lg border border-[rgba(27,107,74,0.2)] bg-[#F8F4EA] px-3 text-xs text-foreground outline-none"
          />
          <button
            type="button"
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1B6B4A] px-3.5 text-sm font-semibold text-white hover:bg-[#165a3e]"
          >
            <Copy className="size-4" />
            {t("copyLink")}
          </button>
        </div>

        {canShare && (
          <button
            type="button"
            // Closing the share sheet rejects: nothing to report
            onClick={() => navigator.share({ title: name, url }).catch(() => {})}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] py-2 text-sm font-semibold text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.06)]"
          >
            <Share2 className="size-4" />
            {t("shareVia")}
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
