"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";
import { Handshake, MessageCircle, Phone } from "lucide-react";

import ReportDialog from "@/components/report/report-dialog";
import { useRouter } from "@/i18n/navigation";
import { startChat } from "@/lib/chat-actions";
import { trackContact } from "@/lib/track-contact";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";
import type { Money } from "@/types/plans";

import MobileBar from "./mobile-bar";
import OfferDialog from "./offer-dialog";
import SecondaryActions from "./secondary-actions";
import WhatsAppIcon from "./whatsapp-icon";

const outline =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D9D1BD] bg-white text-sm font-semibold hover:border-[#1B6B4A]";
const solid = "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold";
const noop = () => () => {};

// What a buyer can do with the listing. `contact` is false once it can't be
// bought: save, share and report stay
export default function ActionsBar({
  listingId,
  title,
  path,
  price,
  isStore,
  phone,
  contact,
  available = 1,
}: {
  listingId: number;
  title: string;
  // The listing's canonical path
  path: string;
  price: Money;
  isStore: boolean;
  // The store's branch; null for individuals
  phone: string | null;
  contact: boolean;
  // Pieces a buyer can still ask for (a store's listing can have several)
  available?: number;
}) {
  const t = useTranslations("ListingPage.actions");
  const { requireAuth } = useAuthGate();
  const [dialog, setDialog] = useState<"offer" | "report" | null>(null);
  const router = useRouter();
  const [opening, startOpening] = useTransition();
  const url = useSyncExternalStore(
    noop,
    () => new URL(path, window.location.origin).toString(),
    () => path,
  );
  const id = String(listingId);
  const message = encodeURIComponent(`${title}\n${url}`);
  // Opens the chat about this listing (or the one that exists), then goes to
  // it. own_listing, listing_not_available and blocked come with the API's text
  const openChat = () => {
    if (opening) return;
    startOpening(async () => {
      const result = await startChat(listingId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      router.push(`/account/messages?thread=${result.data.id}`);
    });
  };
  const chat = () => requireAuth({ type: "chat-listing", listingId: id }, openChat, "signIn");
  const offer = () => requireAuth({ type: "make-offer", listingId: id }, () => setDialog("offer"));

  // A guest tapped one of these, then signed in: carry on
  useResumeAction(
    (action) =>
      (action.type === "chat-listing" ||
        action.type === "make-offer" ||
        action.type === "report-listing") &&
      action.listingId === id,
    (action) => {
      if (action.type === "chat-listing") openChat();
      else setDialog(action.type === "make-offer" ? "offer" : "report");
    },
  );

  return (
    <div className="flex flex-col gap-3">
      {contact && (
        <>
          <button type="button" onClick={chat} className={`${solid} bg-[#1B6B4A] text-[#FAF6EF] hover:bg-[#0F4A31]`}>
            <MessageCircle className="size-4.5" aria-hidden />
            {t("chat")}
          </button>
          <button type="button" onClick={offer} className={`${solid} bg-[#C9A445] text-[#071E14] hover:bg-[#B8943A]`}>
            <Handshake className="size-4.5" aria-hidden />
            {t("offer")}
          </button>
          {phone && (
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${phone}`}
                onClick={() => trackContact("call_click", { listing_id: listingId })}
                className={outline}
              >
                <Phone className="size-4" aria-hidden />
                {t("call")}
              </a>
              <a
                href={`https://wa.me/${phone.replace(/\D/g, "")}?text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContact("whatsapp_click", { listing_id: listingId })}
                className={outline}
              >
                <WhatsAppIcon className="size-4" />
                {t("whatsapp")}
              </a>
            </div>
          )}
          <MobileBar price={price.formatted} onOffer={offer} onChat={chat} />
        </>
      )}

      <SecondaryActions
        listingId={id}
        url={url}
        shareHref={`https://wa.me/?text=${message}`}
        onReport={() => requireAuth({ type: "report-listing", listingId: id }, () => setDialog("report"))}
      />

      <OfferDialog
        listingId={listingId}
        open={dialog === "offer"}
        onClose={() => setDialog(null)}
        price={price}
        isStore={isStore}
        available={available}
      />
      <ReportDialog
        targetType="listing"
        targetId={listingId}
        open={dialog === "report"}
        onClose={() => setDialog(null)}
      />
    </div>
  );
}
