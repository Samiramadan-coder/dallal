"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { UserPlus } from "lucide-react";

import { useRouter } from "@/i18n/navigation";
import { removeMember } from "@/lib/store-team-actions";
import { PERSONAL_HOME } from "@/constants/account-menu";
import SettingsCard from "@/components/account/settings/settings-card";
import { useStoreAction } from "@/components/store-settings/use-store-action";
import type { TeamMember } from "@/types/my-store";
import ConfirmDialog from "./confirm-dialog";
import EditMemberDialog from "./edit-member-dialog";
import InviteDialog from "./invite-dialog";
import MemberRow from "./member-row";

// The store's members (the owner isn't listed). The owner invites, edits
// and removes; a manager sees the list and can leave
export default function TeamList({ members, storeName, isOwner, meId }: {
  members: TeamMember[];
  storeName: string;
  isOwner: boolean;
  meId: number;
}) {
  const t = useTranslations("Dashboard.team");
  const handle = useStoreAction();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const leaving = removing?.user.id === meId;

  function remove() {
    if (!removing) return;
    startTransition(async () => {
      if (!handle(await removeMember(removing.id))) return;
      setRemoving(null);
      // Not in the store any more: back to the personal account
      if (leaving) router.push(PERSONAL_HOME);
    });
  }

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      {members.length === 0 ? (
        <p className="text-sm text-muted-foreground">{isOwner ? t("empty") : t("emptyReadOnly")}</p>
      ) : (
        <ul className="divide-y divide-[#efe8db] rounded-xl border border-[#efe8db]">
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isOwner={isOwner}
              isMe={member.user.id === meId}
              onEdit={() => setEditing(member)}
              onRemove={() => setRemoving(member)}
            />
          ))}
        </ul>
      )}

      {isOwner && (
        <button
          type="button"
          onClick={() => setInviting(true)}
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#1B6B4A] px-5 text-sm font-semibold text-white hover:bg-[#155a3d]"
        >
          <UserPlus className="size-4" />
          {t("invite")}
        </button>
      )}

      <InviteDialog open={inviting} onOpenChange={setInviting} />
      {editing && (
        <EditMemberDialog key={editing.id} member={editing} storeName={storeName} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={removing !== null}
        title={leaving ? t("leaveTitle", { store: storeName }) : t("removeTitle", { name: removing?.user.name ?? "" })}
        description={leaving ? t("leaveConfirm") : t("removeConfirm")}
        confirmLabel={
          leaving ? t("leave") : removing?.status === "invited" ? t("cancelInvite") : t("remove")
        }
        pending={pending}
        onConfirm={remove}
        onClose={() => setRemoving(null)}
      />
    </SettingsCard>
  );
}
