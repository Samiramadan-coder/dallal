"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cancelClass, controlClass, submitClass } from "@/components/account/profile/styles";
import { updateCollection } from "@/lib/my-store-actions";
import { searchCollectionPieces, type PieceOption } from "@/lib/collection-pieces-actions";
import type { PageMeta } from "@/types/listing";
import type { ManagedCollection } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";

type Props = {
  collection: ManagedCollection;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Picks a collection's pieces from the store's active listings. The choice
// is kept across searches and pages, and saved as the whole list
export default function CollectionPiecesDialog({ collection, name, open, onOpenChange }: Props) {
  const t = useTranslations("Dashboard.storeSettings.collections.pieces");
  const tSettings = useTranslations("Dashboard.storeSettings");
  const handle = useStoreAction();
  const [selected, setSelected] = useState(() => new Set(collection.listing_ids));
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<PieceOption[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, startSaving] = useTransition();

  // A fresh search (first page) a moment after typing stops
  useEffect(() => {
    if (!open) return;
    let stale = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchCollectionPieces(query, 1);
        if (stale) return;
        setItems(res.data);
        setMeta(res.meta);
      } catch {
        if (!stale) setMeta(null);
      } finally {
        if (!stale) setLoading(false);
      }
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [open, query]);

  const loadMore = async () => {
    if (!meta) return;
    setLoading(true);
    try {
      const res = await searchCollectionPieces(query, meta.current_page + 1);
      setItems((current) => [...current, ...res.data.filter((p) => !current.some((c) => c.id === p.id))]);
      setMeta(res.meta);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (id: number, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const save = () =>
    startSaving(async () => {
      if (handle(await updateCollection(collection.id, { listing_ids: [...selected] }))) onOpenChange(false);
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col bg-white text-foreground sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("title", { name })}</DialogTitle>
          <DialogDescription>{t("selected", { count: selected.size })}</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${controlClass} ps-9`}
          />
        </div>

        <ul className="-mx-1 min-h-40 flex-1 overflow-y-auto px-1" aria-busy={loading}>
          {items.map((p) => {
            const id = `piece-${p.id}`;
            return (
              <li key={p.id}>
                <label htmlFor={id} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-black/3">
                  <Checkbox id={id} checked={selected.has(p.id)} onCheckedChange={(v) => toggle(p.id, v === true)} />
                  {p.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.thumb} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span className="size-12 shrink-0 rounded-lg bg-muted" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{p.title}</span>
                    <span className="block text-xs text-muted-foreground">{p.price}</span>
                  </span>
                </label>
              </li>
            );
          })}
          {!loading && items.length === 0 && (
            <li className="py-8 text-center text-sm text-muted-foreground">{t(query.trim() ? "noResults" : "empty")}</li>
          )}
          {loading && (
            <li className="flex justify-center py-4"><Spinner /></li>
          )}
          {!loading && meta && meta.current_page < meta.last_page && (
            <li className="flex justify-center py-2">
              <Button type="button" variant="outline" onClick={loadMore} className={cancelClass}>
                {t("more")}
              </Button>
            </li>
          )}
        </ul>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className={cancelClass}>
            {t("cancel")}
          </Button>
          <Button type="button" onClick={save} disabled={saving} className={submitClass}>
            {saving && <Spinner />}
            {saving ? tSettings("saving") : tSettings("save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
