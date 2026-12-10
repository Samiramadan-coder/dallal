"use client";

import { toast } from "sonner";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { setStoreFollow } from "@/lib/store-follow-actions";

// Unfollow from the followed-stores list, then reload the list
export default function UnfollowButton({
  storeId,
  storeName,
}: {
  storeId: number;
  storeName: string;
}) {
  const t = useTranslations("Account.pages.saved.following");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t("unfollowStore", { name: storeName })}
      onClick={() =>
        startTransition(async () => {
          const result = await setStoreFollow(storeId, false);
          if (!result.ok) {
            toast.error(result.message);
            return;
          }
          toast.success(t("unfollowed", { name: storeName }));
          router.refresh();
        })
      }
      className="shrink-0 rounded-lg border border-[rgba(27,107,74,0.2)] px-3 py-1.5 text-xs font-semibold text-[#1B6B4A] transition-colors hover:bg-[rgba(27,107,74,0.06)] disabled:opacity-50"
    >
      {t("unfollow")}
    </button>
  );
}
