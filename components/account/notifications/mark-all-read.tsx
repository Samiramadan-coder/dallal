"use client";

import { CheckCheck } from "lucide-react";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { markNotificationsRead } from "@/lib/notification-actions";
import { NOTIFICATIONS_ARRIVED_EVENT } from "@/lib/notification-link";

export default function MarkAllRead() {
  const t = useTranslations("Notifications");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await markNotificationsRead();
          if (!result.ok) toast.error(result.message);
          else window.dispatchEvent(new Event(NOTIFICATIONS_ARRIVED_EVENT));
          router.refresh();
        })
      }
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2d9c6] bg-white px-3 py-1.5 text-xs font-bold text-foreground hover:bg-[#f7f4ee] disabled:opacity-60"
    >
      {pending ? <Spinner className="size-3.5" /> : <CheckCheck className="size-3.5" />}
      {t("markAllRead")}
    </button>
  );
}
