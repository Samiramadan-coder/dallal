"use client";

import { useEffect } from "react";
import { recordListingView } from "@/lib/saved-actions";
import { useUser } from "@/providers/user-data";

// Adds the listing to a signed-in visitor's "Recently viewed"
export default function RecordView({ listingId }: { listingId: number }) {
  const { user } = useUser();
  const signedIn = Boolean(user);

  useEffect(() => {
    if (signedIn) recordListingView(listingId).catch(() => {});
  }, [signedIn, listingId]);

  return null;
}
