"use client";

import { useTransition } from "react";
import { toast } from "@/lib/toast";
import { useTranslations } from "next-intl";
import { Store } from "lucide-react";

import { useHardNavigate, useRouter } from "@/i18n/navigation";
import { Spinner } from "@/components/ui/spinner";
import { answerInvitation } from "@/lib/store-team-actions";
import { STORE_HOME } from "@/constants/account-menu";
import SettingsCard from "@/components/account/settings/settings-card";
import type { StoreInvitation } from "@/types/my-store";

// Stores that invited the user to their team. Accepting opens that store's
// dashboard; declining just removes the invitation
export default function StoreInvitations({ invitations }: { invitations: StoreInvitation[] }) {
  const t = useTranslations("Account.overview.invitations");
  const router = useRouter();
  const navigate = useHardNavigate();
  const [pending, startTransition] = useTransition();

  function answer(invitation: StoreInvitation, accept: boolean) {
    startTransition(async () => {
      const result = await answerInvitation(invitation.id, invitation.store.id, accept);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      if (result.data.message) toast.success(result.data.message);
      // Accepting switches to that store: a full load, so the header and
      // sidebar show it too
      if (accept) return navigate(STORE_HOME);
      router.refresh();
    });
  }

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <ul className="divide-y divide-[#efe8db] rounded-xl border border-[#efe8db]">
        {invitations.map((invitation) => (
          <li key={invitation.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8f2ec] text-[#1B6B4A]">
              <Store className="size-5" />
            </span>
            <p className="min-w-0 flex-1 text-sm">
              {t("invited", { store: invitation.store.name, role: invitation.role_label })}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => answer(invitation, false)}
                className="h-10 rounded-xl border border-[#e2d9c6] bg-white px-4 text-sm font-semibold hover:bg-[#f3ede1] disabled:opacity-50"
              >
                {t("decline")}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => answer(invitation, true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1B6B4A] px-4 text-sm font-semibold text-white hover:bg-[#155a3d] disabled:opacity-50"
              >
                {pending && <Spinner />}
                {t("accept")}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </SettingsCard>
  );
}
