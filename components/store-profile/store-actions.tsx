"use client";

import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { trackContact } from "@/lib/track-contact";
import { useTranslations } from "next-intl";
import ShareStore from "./share-store";
import { useStoreFollow } from "./store-follow";
import { useAuthGate } from "@/providers/auth-gate";
import { Check, MessageSquare, Navigation, Phone, Plus } from "lucide-react";

const outline =
  "inline-flex items-center gap-1.5 rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3.5 py-2 text-sm font-semibold text-[#1B6B4A] transition-colors hover:bg-[rgba(27,107,74,0.06)]";
const solid =
  "inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B4A] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#165a3e]";

// Chat, call and directions for the main branch; follow and share.
// Chat and follow need an account (not a verified ID)
export default function StoreActions({
  store,
}: {
  store: {
    id: number;
    slug: string;
    name: string;
    // The main branch's
    phone: string | null;
    location: { lat: number; lng: number } | null;
    // From GET /v1/stores/{id}/share; the QR code is drawn here without it
    shareUrl: string;
    qrUrl: string | null;
  };
}) {
  const t = useTranslations("StoreProfile.actions");
  const { requireAuth } = useAuthGate();
  const { following, pending, setFollowing } = useStoreFollow();
  const storeSlug = store.slug;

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
        {store.phone && (
          <a
            href={`tel:${store.phone}`}
            onClick={() => trackContact("call_click", { store_id: store.id })}
            className={outline}
          >
            <Phone className="size-4" />
            {t("call")}
          </a>
        )}
        {store.location && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${store.location.lat},${store.location.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackContact("directions_click", { store_id: store.id })}
            className={outline}
          >
            <Navigation className="size-4 rtl:-scale-x-100" />
            {t("directions")}
          </a>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          aria-pressed={following}
          aria-busy={pending}
          className={cn(following ? outline : solid)}
          onClick={() =>
            requireAuth(
              { type: "follow-store", storeSlug },
              () => setFollowing(!following),
              "signIn",
            )
          }
        >
          {following ? <Check className="size-4" /> : <Plus className="size-4" />}
          {following ? t("following") : t("follow")}
        </button>
        <ShareStore
          name={store.name}
          url={store.shareUrl}
          qrUrl={store.qrUrl}
          className={outline}
        />
      </div>
    </div>
  );
}
