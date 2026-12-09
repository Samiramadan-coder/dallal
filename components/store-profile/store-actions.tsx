"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { MapStore } from "@/constants/nearby-stores";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";
import {
  Check,
  MessageCircle,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  Share2,
} from "lucide-react";

const outline =
  "inline-flex items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3.5 py-2 text-sm font-semibold text-[#1B6B4A] transition-colors hover:bg-[rgba(27,107,74,0.06)]";
const solid =
  "inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B4A] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#165a3e]";

// Chat, call, WhatsApp and directions for the main branch; follow and share.
// Chat and follow need an account (not a verified ID)
export default function StoreActions({ store }: { store: MapStore }) {
  const t = useTranslations("StoreProfile.actions");
  const { requireAuth } = useAuthGate();
  // TODO: load and persist with the follow API once it exists
  const [following, setFollowing] = useState(false);
  const storeSlug = store.slug;

  // A guest tapped Follow, then signed up: follow without another tap
  useResumeAction(
    (action) => action.type === "follow-store" && action.storeSlug === storeSlug,
    () => setFollowing(true),
  );

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      // Closing the share sheet rejects: nothing to report
      await navigator.share({ title: store.name, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success(t("linkCopied"));
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={solid}
          onClick={() =>
            requireAuth(
              { type: "chat-store", storeSlug },
              () => toast(t("chatSoon")),
              "signIn",
            )
          }
        >
          <MessageSquare className="size-4" />
          {t("chat")}
        </button>
        <a href={`tel:${store.phone}`} className={outline}>
          <Phone className="size-4" />
          {t("call")}
        </a>
        {store.whatsapp && (
          <a
            href={`https://wa.me/${store.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className={outline}
          >
            <MessageCircle className="size-4" />
            {t("whatsapp")}
          </a>
        )}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className={outline}
        >
          <Navigation className="size-4 rtl:-scale-x-100" />
          {t("directions")}
        </a>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          aria-pressed={following}
          className={cn(following ? outline : solid)}
          onClick={() =>
            requireAuth(
              { type: "follow-store", storeSlug },
              () => setFollowing((v) => !v),
              "signIn",
            )
          }
        >
          {following ? <Check className="size-4" /> : <Plus className="size-4" />}
          {following ? t("following") : t("follow")}
        </button>
        <button type="button" className={outline} onClick={share}>
          <Share2 className="size-4" />
          {t("share")}
        </button>
      </div>
    </div>
  );
}
