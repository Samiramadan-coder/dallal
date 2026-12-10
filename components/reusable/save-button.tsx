"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import type { GateLevel } from "@/lib/auth-gate";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";

export default function SaveButton({
  label,
  listingId,
  requires = "id",
  className,
}: {
  label: string;
  listingId: string;
  // "id" (default): an account and a verified ID; "signIn": an account only
  requires?: GateLevel;
  // Overrides the default spot (top corner of a card's photo)
  className?: string;
}) {
  const { requireAuth } = useAuthGate();
  // TODO: load and persist with the saved-listings API once it exists
  const [saved, setSaved] = useState(false);

  // A guest tapped Save, then signed up: save it without another tap
  useResumeAction(
    (action) =>
      action.type === "save-listing" && action.listingId === listingId,
    () => setSaved(true),
  );

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      onClick={() =>
        requireAuth(
          { type: "save-listing", listingId },
          () => setSaved((v) => !v),
          requires,
        )
      }
      className={cn(
        "absolute top-3 inset-e-3 z-2 flex size-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all duration-200",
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
