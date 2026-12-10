"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateMember } from "@/lib/store-team-actions";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { cancelClass, controlClass, labelClass, submitClass } from "@/components/account/profile/styles";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { asFieldError, useStoreAction } from "@/components/store-settings/use-store-action";
import OptionSelect from "@/components/store-settings/option-select";
import { MEMBER_ROLES, type MemberUpdate, type TeamMember } from "@/types/my-store";
import type { FieldErrors } from "@/lib/api/errors";

// The owner changes a member's role or the name buyers see in chats. Only
// what changed is sent
export default function EditMemberDialog({ member, storeName, onClose }: {
  member: TeamMember;
  storeName: string;
  onClose: () => void;
}) {
  const t = useTranslations("Dashboard.team.form");
  const handle = useStoreAction();
  const [pending, startTransition] = useTransition();
  const [role, setRole] = useState(member.role);
  const [displayName, setDisplayName] = useState(member.display_name);
  const [errors, setErrors] = useState<FieldErrors>({});
  const error = asFieldError(errors.display_name);

  function save() {
    const update: MemberUpdate = {};
    if (role !== member.role) update.role = role as MemberUpdate["role"];
    if (displayName.trim() !== member.display_name) update.display_name = displayName.trim();
    if (Object.keys(update).length === 0) return onClose();

    startTransition(async () => {
      if (handle(await updateMember(member.id, update), setErrors)) onClose();
    });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white text-foreground sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("editTitle", { name: member.user.name })}</DialogTitle>
        </DialogHeader>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div>
            <label htmlFor="member-role" className={labelClass}>{t("role")}</label>
            <OptionSelect
              id="member-role"
              value={role}
              onChange={setRole}
              options={MEMBER_ROLES.map((r) => ({ value: r, label: t(`roleNames.${r}`) }))}
            />
          </div>

          <LabeledField id="display_name" label={t("displayName")} error={error} labelClassName={labelClass}>
            <Input
              {...fieldA11yProps("display_name", error)}
              value={displayName}
              maxLength={80}
              onChange={(e) => setDisplayName(e.target.value)}
              className={controlClass}
            />
          </LabeledField>
          <p className="-mt-2 text-xs text-muted-foreground">{t("displayNameHint", { store: storeName })}</p>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} className={cancelClass}>
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={pending || !displayName.trim()} className={submitClass}>
              {pending && <Spinner />}
              {t("save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
