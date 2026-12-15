"use client";

import { useTransition } from "react";
import { BookmarkX } from "lucide-react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { useSavedListings } from "@/providers/saved-listings";

// Unsaves a listing, then reloads the list without it
export default function RemoveSavedButton({
  listingId,
  title,
}: {
  listingId: number;
  title: string;
}) {
  const t = useTranslations("Account.pages.saved");
  const router = useRouter();
  const { setSaved } = useSavedListings();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t("removeListing", { title })}
      onClick={() =>
        startTransition(async () => {
          if (await setSaved(listingId, false)) router.refresh();
        })
      }
      className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A8678] transition-colors hover:text-[#C0453B] disabled:opacity-50"
    >
      <BookmarkX className="size-3.5" aria-hidden />
      {t("remove")}
    </button>
  );
}
