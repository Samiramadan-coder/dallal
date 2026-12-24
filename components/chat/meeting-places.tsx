"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Landmark } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCountryParam } from "@/i18n/navigation";
import { listMeetingCities, listMeetingPlaces } from "@/lib/meeting-place-actions";
import type { MeetingPlace } from "@/types/meeting-place";

type City = { id: number; name: string };

// "Suggest a place to meet": the admin's places in a city of the URL
// country (DH-125). Picking one sends it: as a location when it has one,
// else as text
export default function MeetingPlaces({
  disabled,
  className,
  onPick,
}: {
  disabled: boolean;
  className: string;
  onPick: (place: MeetingPlace) => void;
}) {
  const t = useTranslations("Chat.meeting");
  const country = useCountryParam();
  const [open, setOpen] = useState(false);
  const [cities, setCities] = useState<City[] | null>(null);
  const [city, setCity] = useState<number | null>(null);
  const [places, setPlaces] = useState<MeetingPlace[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();

  // The cities, once, when it first opens
  useEffect(() => {
    if (!open || cities || !country) return;
    startLoading(async () => {
      const result = await listMeetingCities(country);
      if (!result.ok) return setError(result.message);
      setCities(result.data);
      if (result.data[0]) setCity(result.data[0].id);
    });
  }, [open, cities, country]);

  // The places of the chosen city
  useEffect(() => {
    if (!open || !city || !country) return;
    startLoading(async () => {
      setPlaces(null);
      const result = await listMeetingPlaces(country, city);
      if (!result.ok) return setError(result.message);
      setError(null);
      setPlaces(result.data);
    });
  }, [open, city, country]);

  if (!country) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        aria-label={t("button")}
        title={t("button")}
        className={className}
      >
        <Landmark className="size-5" aria-hidden />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl bg-white p-6 ring-0 sm:max-w-md">
          <DialogTitle className="text-lg font-bold text-foreground ltr:font-playfair">{t("title")}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">{t("description")}</DialogDescription>

          {cities && cities.length > 0 && (
            <select
              value={city ?? ""}
              onChange={(event) => setCity(Number(event.target.value))}
              aria-label={t("city")}
              className="h-10 rounded-xl border border-[#e2d9c6] bg-white px-3 text-sm"
            >
              {cities.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}

          {error ? (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          ) : loading || !places ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner />
              {t("loading")}
            </p>
          ) : places.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("empty")}</p>
          ) : (
            <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
              {places.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onPick(place);
                    }}
                    className="flex w-full cursor-pointer flex-col items-start rounded-xl border border-[#e8e1d3] px-4 py-3 text-start hover:border-[#1B6B4A] hover:bg-[#f7fbf8]"
                  >
                    <span className="text-sm font-semibold text-foreground">{place.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {place.type_label}
                      {place.lat == null && ` · ${t("noLocation")}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
