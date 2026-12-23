"use client";

import Image from "@/components/reusable/app-image";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Undo2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateStoreMedia } from "@/lib/my-store-actions";
import FilePicker from "@/components/store-open/file-picker";
import SettingsCard from "@/components/account/settings/settings-card";
import { labelClass, submitClass } from "@/components/account/profile/styles";
import type { PhotoKind } from "@/types/store-page";
import type { StoreSettings } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";
import NewPhotos, { type NewPhoto } from "./new-photos";

// Logo, cover and shop photos, sent together as one multipart request
export default function MediaForm({ settings }: { settings: StoreSettings }) {
  const t = useTranslations("Dashboard.storeSettings.media");
  const tCommon = useTranslations("Dashboard.storeSettings");
  const handle = useStoreAction();
  const [pending, startTransition] = useTransition();
  const [logo, setLogo] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [added, setAdded] = useState<NewPhoto[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const dirty = Boolean(logo || cover || added.length || removed.length);

  function save() {
    const data = new FormData();
    if (logo) data.append("logo", logo);
    if (cover) data.append("cover", cover);
    for (const photo of added) {
      data.append("photos[]", photo.file);
      data.append("photo_kinds[]", photo.kind);
    }
    for (const path of removed) data.append("remove_photos[]", path);

    startTransition(async () => {
      if (handle(await updateStoreMedia(data))) {
        setLogo(null);
        setCover(null);
        setAdded([]);
        setRemoved([]);
      }
    });
  }

  const current = (url: string | null, wide = false) =>
    url && (
      <div className={cn("relative mb-2 overflow-hidden rounded-lg bg-[#F2EEE6]", wide ? "aspect-3/1 w-full sm:w-56" : "size-20")}>
        <Image src={url} alt="" fill sizes="224px" className="object-cover" />
      </div>
    );

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            {current(settings.logo_url)}
            <FilePicker id="logo" label={t("logo")} kind="image" value={logo} onChange={setLogo} />
          </div>
          <div>
            {current(settings.cover_url, true)}
            <FilePicker id="cover" label={t("cover")} kind="image" shape="wide" value={cover} onChange={setCover} />
          </div>
        </div>

        <div>
          <p className={labelClass}>{t("photos")}</p>
          {settings.photos.length > 0 && (
            <ul className="mt-2 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {settings.photos.map((photo, i) => {
                const path = settings.photo_paths[i]?.path;
                const isRemoved = path !== undefined && removed.includes(path);
                return (
                  <li key={photo.url} className="relative aspect-square overflow-hidden rounded-xl bg-[#F2EEE6]">
                    <Image src={photo.url} alt="" fill sizes="160px" className={cn("object-cover", isRemoved && "opacity-30")} />
                    <span className="absolute bottom-1 start-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white">
                      {isRemoved ? t("willRemove") : t(`kind.${photo.kind as PhotoKind}`)}
                    </span>
                    {path && (
                      <button
                        type="button"
                        aria-label={isRemoved ? t("keepPhoto") : t("removePhoto")}
                        onClick={() =>
                          setRemoved((list) =>
                            isRemoved ? list.filter((p) => p !== path) : [...list, path],
                          )
                        }
                        className="absolute end-1 top-1 rounded-full bg-white/90 p-1 text-foreground shadow hover:bg-white"
                      >
                        {isRemoved ? <Undo2 className="size-3.5" /> : <X className="size-3.5" />}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <NewPhotos photos={added} onChange={setAdded} />
        </div>

        {dirty && (
          <div className="flex justify-end">
            <Button type="button" onClick={save} disabled={pending} className={submitClass}>
              {pending && <Spinner />}
              {pending ? tCommon("saving") : tCommon("save")}
            </Button>
          </div>
        )}
      </div>
    </SettingsCard>
  );
}
