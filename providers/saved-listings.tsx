"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { loadSavedIds, setListingSaved } from "@/lib/saved-actions";
import { useUser } from "@/providers/user-data";

type SavedState = {
  // Whose hearts these are
  userId: number | string | null;
  // As loaded from the API; null until then
  ids: Set<number> | null;
  // What was tapped since, which wins over `ids`
  changed: Map<number, boolean>;
};

const EMPTY: SavedState = { userId: null, ids: null, changed: new Map() };

type SavedListingsContext = {
  // `fallback` answers until the saved ids are loaded
  isSaved: (listingId: number, fallback?: boolean) => boolean;
  // Loads the saved ids, once per signed-in user
  ensureLoaded: () => void;
  // Updates the heart straight away and undoes it if the API refuses
  setSaved: (listingId: number, saved: boolean) => Promise<boolean>;
};

const Context = createContext<SavedListingsContext | null>(null);

export function SavedListingsProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("Listing");
  const { user } = useUser();
  const userId = user?.id ?? null;
  const [state, setState] = useState<SavedState>(EMPTY);
  const loadedFor = useRef<number | string | null>(null);

  const current = state.userId === userId ? state : EMPTY;

  const ensureLoaded = useCallback(() => {
    if (userId === null || loadedFor.current === userId) return;
    loadedFor.current = userId;
    loadSavedIds()
      .then((ids) =>
        setState((prev) => ({
          userId,
          ids: new Set(ids),
          changed: prev.userId === userId ? prev.changed : new Map(),
        })),
      )
      .catch(() => {
        loadedFor.current = null;
      });
  }, [userId]);

  const mark = useCallback(
    (listingId: number, saved: boolean) =>
      setState((prev) => {
        const same = prev.userId === userId;
        const changed = new Map(same ? prev.changed : undefined);
        changed.set(listingId, saved);
        return { userId, ids: same ? prev.ids : null, changed };
      }),
    [userId],
  );

  const setSaved = useCallback(
    async (listingId: number, saved: boolean) => {
      mark(listingId, saved);
      const result = await setListingSaved(listingId, saved).catch(() => null);
      if (result?.ok) return true;
      mark(listingId, !saved);
      toast.error(result?.message ?? t("saveError"));
      return false;
    },
    [mark, t],
  );

  const isSaved = (listingId: number, fallback = false) =>
    current.changed.get(listingId) ??
    (current.ids ? current.ids.has(listingId) : fallback);

  return (
    <Context.Provider value={{ isSaved, ensureLoaded, setSaved }}>
      {children}
    </Context.Provider>
  );
}

export function useSavedListings() {
  const context = useContext(Context);
  if (!context) {
    throw new Error("useSavedListings must be used within SavedListingsProvider");
  }
  return context;
}
