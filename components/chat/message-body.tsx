import { useTranslations } from "next-intl";
import { MapPin } from "lucide-react";

import type { ChatMessage } from "@/types/chat";

import MessagePhotos from "./message-photos";

// What a message says, by its type. Unknown types show their text
export default function MessageBody({ message }: { message: ChatMessage }) {
  const t = useTranslations("Chat");
  const text = message.body && <p className="whitespace-pre-line">{message.body}</p>;

  if (message.type === "image") {
    return (
      <div className="flex flex-col gap-2">
        <MessagePhotos photos={message.photos} />
        {text}
      </div>
    );
  }

  if (message.type === "location" && message.location) {
    const { lat, lng, label } = message.location;
    return (
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 font-semibold underline-offset-2 hover:underline"
      >
        <MapPin className="size-4 shrink-0" aria-hidden />
        <span>
          {label ?? t("location")}
          <span className="block text-xs font-normal opacity-80">{t("openMap")}</span>
        </span>
      </a>
    );
  }

  // The body already says what happened ("Offer: 1,520 AED", "Accepted …")
  if (message.type === "offer" && message.offer) {
    const { amount, quantity } = message.offer;
    return (
      <div className="flex flex-col gap-1">
        {text}
        <p className="text-base font-bold ltr:font-playfair">
          {amount.formatted}
          {quantity > 1 && <span className="text-xs font-normal"> {t("quantity", { count: quantity })}</span>}
        </p>
      </div>
    );
  }

  return text;
}
