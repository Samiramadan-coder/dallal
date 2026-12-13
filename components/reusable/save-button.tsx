"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import type { GateLevel } from "@/lib/auth-gate";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";
import { useSavedListings } from "@/providers/saved-listings";

export default function SaveButton({
  label,
  listingId,
  requires = "signIn",
  initialSaved = false,
  onChange,
  className,
}: {
  label: string;
  listingId: string;
  // "signIn" (default): saving needs an account; "id": a verified ID too
  requires?: GateLevel;
  // Known to be saved before the saved ids are loaded (the saved list)
  initialSaved?: boolean;
  // Runs once the API accepted the change
  onChange?: (saved: boolean) => void;
  // Overrides the default spot (top corner of a card's photo)
  className?: string;
}) {
  const { requireAuth } = useAuthGate();
  const { isSaved, ensureLoaded, setSaved } = useSavedListings();
  // The individual market's mock cards have no listing id: nothing to store
  const id = /^\d+$/.test(listingId) ? Number(listingId) : null;
  const [localSaved, setLocalSaved] = useState(false);
  const saved = id === null ? localSaved : isSaved(id, initialSaved);

  useEffect(() => {
    if (id !== null) ensureLoaded();
  }, [id, ensureLoaded]);

  async function change(next: boolean) {
    if (id === null) return setLocalSaved(next);
    if (await setSaved(id, next)) onChange?.(next);
  }

  // A guest tapped Save, then signed up: save it without another tap
  useResumeAction(
    (action) =>
      action.type === "save-listing" && action.listingId === listingId,
    () => change(true),
  );

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      onClick={() =>
        requireAuth(
          { type: "save-listing", listingId },
          () => change(!saved),
          requires,
        )
      }
      className={cn(
        "absolute top-3 inset-e-3 z-6 flex size-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all duration-200",
        saved
          ? "bg-white text-destructive"
          : "bg-white/85 text-muted-foreground hover:bg-white hover:text-destructive",
        className,
      )}
    >
      <Heart className={cn("size-4", saved && "fill-current")} />
    </button>
  );
}
