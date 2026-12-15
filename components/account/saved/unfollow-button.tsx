"use client";

import { toast } from "sonner";
import { UserMinus } from "lucide-react";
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
      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[rgba(27,107,74,0.18)] bg-white px-4 py-2 text-sm font-semibold text-[#4A4840] transition-colors hover:border-[rgba(27,107,74,0.4)] hover:text-[#1B6B4A] disabled:opacity-50"
    >
      <UserMinus className="size-4" aria-hidden />
      {t("unfollow")}
    </button>
  );
}
