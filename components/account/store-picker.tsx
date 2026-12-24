"use client";

import { useTransition } from "react";
import { toast } from "@/lib/toast";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { useHardNavigate } from "@/i18n/navigation";
import { useUser } from "@/providers/user-data";
import { selectStore } from "@/lib/store-team-actions";
import { STORE_HOME } from "@/constants/account-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Store mode for users in more than one store (their own and team stores):
// picks the store the dashboard manages, then opens its home
export default function StorePicker({ className, triggerClassName }: {
  className?: string;
  triggerClassName?: string;
}) {
  const t = useTranslations("Dashboard.team");
  const { user } = useUser();
  const navigate = useHardNavigate();
  const [pending, startTransition] = useTransition();

  if (!user?.store || user.stores.length < 2) return null;

  function pick(value: string) {
    startTransition(async () => {
      const result = await selectStore(Number(value));
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      // A full load: the header and sidebar then show the new store
      navigate(STORE_HOME);
    });
  }

  return (
    <div className={className}>
      <Select value={String(user.store.id)} onValueChange={pick} disabled={pending}>
        <SelectTrigger
          aria-label={t("switcher")}
          className={cn("h-10 w-full rounded-xl text-sm", triggerClassName)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          {user.stores.map((store) => (
            <SelectItem key={store.id} value={String(store.id)}>
              {store.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
