"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ListChecks, Pencil, Plus, Trash2, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { addCollection, deleteCollection, updateCollection } from "@/lib/my-store-actions";
import SettingsCard from "@/components/account/settings/settings-card";
import { controlClass } from "@/components/account/profile/styles";
import type { Translations } from "@/types/store-page";
import type { ManagedCollection } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";
import CollectionPiecesDialog from "./collection-pieces-dialog";

// The API allows this many (422 collections_limit)
const MAX = 3;

function NameInputs({ value, onChange }: { value: Translations; onChange: (v: Translations) => void }) {
  const t = useTranslations("Dashboard.storeSettings.collections");
  return (
    <div className="grid flex-1 gap-2 sm:grid-cols-2">
      {(["ar", "en"] as const).map((lang) => (
        <Input key={lang} aria-label={t(`name.${lang}`)} placeholder={t(`name.${lang}`)} dir={lang === "ar" ? "rtl" : "ltr"}
          maxLength={60} value={value[lang]} onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
          className={controlClass} />
      ))}
    </div>
  );
}

const iconButton = "rounded-full p-2 text-muted-foreground hover:bg-black/5 disabled:opacity-50";

// Up to 3 featured collections on the store page, each with the pieces
// picked from the store's active listings
export default function Collections({ collections }: { collections: ManagedCollection[] }) {
  const t = useTranslations("Dashboard.storeSettings.collections");
  const lang = useLocale() === "ar" ? "ar" : "en";
  const handle = useStoreAction();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState<Translations>({ ar: "", en: "" });
  const [editing, setEditing] = useState<{ id: number; name: Translations } | null>(null);
  const [picking, setPicking] = useState<ManagedCollection | null>(null);
  const full = collections.length >= MAX;
  const filled = (n: Translations) => Boolean(n.ar.trim() && n.en.trim());

  const run = (action: () => Promise<Parameters<typeof handle>[0]>, done?: () => void) =>
    startTransition(async () => {
      if (handle(await action())) done?.();
    });

  return (
    <SettingsCard title={t("title")} description={t("description", { max: MAX })}>
      {collections.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {collections.map((c) =>
            editing?.id === c.id ? (
              <li key={c.id} className="flex items-center gap-2">
                <NameInputs value={editing.name} onChange={(name) => setEditing({ id: c.id, name })} />
                <button type="button" aria-label={t("saveName")} className={iconButton} disabled={pending || !filled(editing.name)}
                  onClick={() => run(() => updateCollection(c.id, { name: editing.name }), () => setEditing(null))}>
                  <Check className="size-4" />
                </button>
                <button type="button" aria-label={t("cancel")} className={iconButton} onClick={() => setEditing(null)}>
                  <X className="size-4" />
                </button>
              </li>
            ) : (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border border-[#efe8db] px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{c.name[lang]}</span>
                  <span className="block text-xs text-muted-foreground">{t("items", { count: c.listing_ids.length })}</span>
                </span>
                <button type="button" aria-label={t("pick", { name: c.name[lang] })} title={t("pick", { name: c.name[lang] })}
                  className={iconButton} onClick={() => setPicking(c)}>
                  <ListChecks className="size-4" />
                </button>
                <button type="button" aria-label={t("rename", { name: c.name[lang] })} className={iconButton}
                  onClick={() => setEditing({ id: c.id, name: c.name })}>
                  <Pencil className="size-4" />
                </button>
                <button type="button" aria-label={t("delete", { name: c.name[lang] })} className={iconButton} disabled={pending}
                  onClick={() => run(() => deleteCollection(c.id))}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ),
          )}
        </ul>
      )}

      {full ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("limit", { max: MAX })}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <NameInputs value={draft} onChange={setDraft} />
          <button type="button" disabled={pending || !filled(draft)}
            onClick={() => run(() => addCollection({ name: { ar: draft.ar.trim(), en: draft.en.trim() } }), () => setDraft({ ar: "", en: "" }))}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] px-4 text-sm font-semibold text-white hover:bg-[#165a3e] disabled:opacity-50">
            {pending ? <Spinner /> : <Plus className="size-4" />}
            {t("add")}
          </button>
        </div>
      )}
      {picking && (
        <CollectionPiecesDialog
          key={picking.id}
          collection={picking}
          name={picking.name[lang]}
          open
          onOpenChange={(open) => !open && setPicking(null)}
        />
      )}
    </SettingsCard>
  );
}
