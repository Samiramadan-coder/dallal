"use client";

import { useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, MapPin, SendHorizontal, X } from "lucide-react";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { sendLocation, sendPhotos, sendText } from "@/lib/chat-actions";
import type { ActionResult } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import type { ChatMessage, ChatMode } from "@/types/chat";
import type { MeetingPlace } from "@/types/meeting-place";
import MeetingPlaces from "./meeting-places";

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const MAX_TEXT = 2000;

const iconButton =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#1B6B4A] hover:bg-[#f5f0e8] disabled:opacity-50";

// Text, up to 5 photos with a caption, or the user's location (asked first:
// it's where they are). Enter sends, Shift+Enter starts a new line
export default function Composer({
  threadId,
  mode,
  name,
  onSent,
}: {
  threadId: number;
  mode: ChatMode;
  // Who the location goes to
  name: string;
  onSent: (message: ChatMessage) => void;
}) {
  const t = useTranslations("Chat");
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [askLocation, setAskLocation] = useState(false);
  const [sending, startSending] = useTransition();
  const picker = useRef<HTMLInputElement>(null);

  function run(send: () => Promise<ActionResult<ChatMessage>>) {
    startSending(async () => {
      const result = await send();
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      onSent(result.data);
      setText("");
      setPhotos([]);
    });
  }

  function submit() {
    const body = text.trim();
    if (sending) return;

    if (photos.length > 0) {
      const form = new FormData();
      for (const photo of photos) form.append("photos[]", photo);
      if (body) form.set("body", body);
      run(() => sendPhotos(threadId, mode, form));
    } else if (body) {
      run(() => sendText(threadId, mode, body));
    }
  }

  function pick(files: FileList | null) {
    if (!files) return;
    const next = [...photos];
    for (const file of files) {
      if (!file.type.startsWith("image/")) toast.error(t("photoType"));
      else if (file.size > MAX_PHOTO_BYTES) toast.error(t("photoSize"));
      else if (next.length >= MAX_PHOTOS) toast.error(t("photoLimit"));
      else next.push(file);
    }
    setPhotos(next);
    // The same file can be picked again after removing it
    if (picker.current) picker.current.value = "";
  }

  // A suggested place: on the map when it has a location, else its name
  function suggestPlace(place: MeetingPlace) {
    if (place.lat != null && place.lng != null) {
      const { lat, lng } = place;
      run(() => sendLocation(threadId, mode, { lat, lng, label: place.name }));
    } else {
      run(() => sendText(threadId, mode, t("meeting.text", { name: place.name, type: place.type_label })));
    }
  }

  function shareLocation() {
    setAskLocation(false);
    if (!navigator.geolocation) {
      toast.error(t("locationDenied"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => run(() => sendLocation(threadId, mode, { lat: coords.latitude, lng: coords.longitude })),
      () => toast.error(t("locationDenied")),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <div className="border-t border-[#efe8db] bg-white p-3">
      {photos.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {photos.map((photo, index) => (
            <li
              key={`${photo.name}-${index}`}
              className="flex max-w-40 items-center gap-1.5 rounded-lg bg-[#f5f0e8] py-1 ps-2.5 pe-1 text-xs"
            >
              <span className="truncate">{photo.name}</span>
              <button
                type="button"
                onClick={() => setPhotos(photos.filter((_, i) => i !== index))}
                aria-label={t("removePhoto", { name: photo.name })}
                className="cursor-pointer rounded p-0.5 hover:bg-black/10"
              >
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-end gap-1.5">
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => pick(event.target.files)}
        />
        <button
          type="button"
          onClick={() => picker.current?.click()}
          disabled={sending}
          aria-label={t("attach")}
          title={t("attach")}
          className={iconButton}
        >
          <ImagePlus className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setAskLocation(true)}
          disabled={sending}
          aria-label={t("shareLocation")}
          title={t("shareLocation")}
          className={iconButton}
        >
          <MapPin className="size-5" aria-hidden />
        </button>
        <MeetingPlaces disabled={sending} className={iconButton} onPick={suggestPlace} />
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          maxLength={MAX_TEXT}
          rows={1}
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          className="max-h-32 min-h-10 flex-1 resize-none rounded-xl"
        />
        <button
          type="button"
          onClick={submit}
          disabled={sending || (!text.trim() && photos.length === 0)}
          aria-label={t("send")}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#1B6B4A] text-white hover:bg-[#0F4A31] disabled:opacity-50"
        >
          <SendHorizontal className="size-5 rtl:-scale-x-100" aria-hidden />
        </button>
      </div>

      <ConfirmDialog
        open={askLocation}
        onOpenChange={setAskLocation}
        title={t("locationTitle")}
        body={t("locationBody", { name })}
        cancel={t("cancel")}
        confirm={t("locationConfirm")}
        pending={false}
        onConfirm={shareLocation}
      />
    </div>
  );
}
