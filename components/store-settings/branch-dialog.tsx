"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toFormData } from "@/lib/api/form-data";
import { addBranch, updateBranch } from "@/lib/my-store-actions";
import FilePicker from "@/components/store-open/file-picker";
import LocationMap from "@/components/store-open/location-map";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { cancelClass, controlClass, labelClass, submitClass } from "@/components/account/profile/styles";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { City } from "@/types/global";
import type { OpeningHours } from "@/types/store-page";
import type { BranchInput, ManagedBranch } from "@/types/my-store";
import type { FieldErrors } from "@/lib/api/errors";
import { asFieldError, useStoreAction } from "./use-store-action";
import HoursEditor from "./hours-editor";
import CitySelect from "./city-select";

type Draft = {
  name: { ar: string; en: string };
  city_id: string;
  address: string;
  phone: string;
  point: { lat: number; lng: number } | null;
  hours: OpeningHours;
  photo: File | null;
};

function draftOf(branch: ManagedBranch | null): Draft {
  return {
    name: { ar: "", en: "" },
    city_id: branch ? String(branch.city.id) : "",
    address: branch?.address ?? "",
    phone: branch?.phone ?? "",
    point: branch ? { lat: branch.lat, lng: branch.lng } : null,
    hours: branch?.hours ?? {},
    photo: null,
  };
}

// Add a branch (name, place, hours, outside photo), or edit one. When
// editing, only what changed is sent: a new place goes back to review
export default function BranchDialog({
  branch,
  cities,
  open,
  onOpenChange,
}: {
  // null: a new branch
  branch: ManagedBranch | null;
  cities: City[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("Dashboard.storeSettings.branches.form");
  const tCommon = useTranslations("Dashboard.storeSettings");
  const handle = useStoreAction();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState(() => draftOf(branch));
  const [errors, setErrors] = useState<FieldErrors>({});
  const city = cities.find((c) => String(c.id) === draft.city_id) ?? cities[0];
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  function changes(): Partial<BranchInput> {
    const input: Partial<BranchInput> = {};
    if (!branch) {
      const name = { ar: draft.name.ar.trim(), en: draft.name.en.trim() };
      if (name.ar || name.en) input.name = name;
    }
    if (!branch || String(branch.city.id) !== draft.city_id) input.city_id = Number(draft.city_id);
    if (!branch || branch.address !== draft.address.trim()) input.address = draft.address.trim();
    if (!branch || (branch.phone ?? "") !== draft.phone.trim()) input.phone = draft.phone.trim();
    if (draft.point && (!branch || branch.lat !== draft.point.lat || branch.lng !== draft.point.lng)) {
      input.lat = draft.point.lat;
      input.lng = draft.point.lng;
    }
    if (!branch || JSON.stringify(branch.hours) !== JSON.stringify(draft.hours)) input.hours = draft.hours;
    return input;
  }

  function save() {
    const input = changes();
    if (!branch && !draft.point) {
      setErrors({ lat: t("pinRequired") });
      return;
    }
    startTransition(async () => {
      const result = branch
        ? await updateBranch(branch.id, input)
        : await addBranch(
            draft.photo ? toFormData({ ...input, exterior_photo: draft.photo }) : (input as BranchInput),
          );
      if (handle(result, setErrors)) onOpenChange(false);
    });
  }

  const field = (key: "address" | "phone", type = "text") => (
    <LabeledField id={key} label={t(key)} error={asFieldError(errors[key])} labelClassName={labelClass}>
      <Input
        {...fieldA11yProps(key, asFieldError(errors[key]))}
        type={type}
        dir={key === "phone" ? "ltr" : undefined}
        value={draft[key]}
        onChange={(e) => set(key, e.target.value)}
        className={controlClass}
      />
    </LabeledField>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white text-foreground sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{branch ? t("editTitle") : t("addTitle")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5">
          {branch ? (
            <p className="rounded-lg bg-[#fbf5e6] px-3 py-2 text-xs text-[#8B6914]">{t("reviewWarning")}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {(["ar", "en"] as const).map((lang) => (
                <LabeledField key={lang} id={`name.${lang}`} label={t(`name.${lang}`)} labelClassName={labelClass}
                  error={asFieldError(errors[`name.${lang}`])}>
                  <Input
                    id={`name.${lang}`}
                    dir={lang === "ar" ? "rtl" : "ltr"}
                    value={draft.name[lang]}
                    onChange={(e) => set("name", { ...draft.name, [lang]: e.target.value })}
                    className={controlClass}
                  />
                </LabeledField>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <CitySelect cities={cities} value={draft.city_id} onChange={(v) => set("city_id", v)} error={errors.city_id} />
            {field("phone", "tel")}
          </div>
          {field("address")}

          <div>
            <p className={labelClass}>{t("pin")}</p>
            <div className="mt-2">
              <LocationMap
                key={draft.city_id}
                value={draft.point}
                fallback={draft.point ?? (city ? { lat: city.lat, lng: city.lng } : { lat: 25.2048, lng: 55.2708 })}
                onChange={(point) => set("point", point)}
              />
            </div>
            {(errors.lat || errors.lng) && (
              <p role="alert" className="mt-1 text-[13px] text-[#B3261E]">{errors.lat ?? errors.lng}</p>
            )}
          </div>

          <div>
            <p className={labelClass}>{t("hours")}</p>
            <div className="mt-2">
              <HoursEditor value={draft.hours} onChange={(hours) => set("hours", hours)} />
            </div>
            {Object.entries(errors).find(([k]) => k.startsWith("hours"))?.[1] && (
              <p role="alert" className="mt-1 text-[13px] text-[#B3261E]">{t("hoursInvalid")}</p>
            )}
          </div>

          {!branch && (
            <FilePicker id="exterior_photo" label={t("photo")} kind="photo" value={draft.photo}
              onChange={(file) => set("photo", file)} error={errors.exterior_photo} />
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className={cancelClass}>
              {t("cancel")}
            </Button>
            <Button type="button" onClick={save} disabled={pending} className={submitClass}>
              {pending && <Spinner />}
              {pending ? tCommon("saving") : tCommon("save")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
