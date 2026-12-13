"use client";

import { useTranslations } from "next-intl";
import { Check, UserPlus } from "lucide-react";

import { useStoreFollow } from "@/components/store-profile/store-follow";
import { useAuthGate } from "@/providers/auth-gate";

// Follow the seller's store (needs a StoreFollowProvider)
export default function FollowButton({ storeSlug }: { storeSlug: string }) {
  const t = useTranslations("StoreProfile.actions");
  const { requireAuth } = useAuthGate();
  const { following, pending, setFollowing } = useStoreFollow();

  return (
    <button
      type="button"
      aria-pressed={following}
      aria-busy={pending}
      onClick={() =>
        requireAuth({ type: "follow-store", storeSlug }, () => setFollowing(!following), "signIn")
      }
      className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D9D1BD] px-3 text-xs font-bold transition-colors hover:border-[#1B6B4A]"
    >
      {following ? <Check className="size-3.5" aria-hidden /> : <UserPlus className="size-3.5" aria-hidden />}
      {following ? t("following") : t("follow")}
    </button>
  );
}
