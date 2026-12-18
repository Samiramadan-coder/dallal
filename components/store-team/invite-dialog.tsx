"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { inviteMember } from "@/lib/store-team-actions";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { cancelClass, controlClass, labelClass, submitClass } from "@/components/account/profile/styles";
import { optionActiveClass, optionClass, optionIdleClass } from "@/components/account/settings/settings-card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { asFieldError, useStoreAction } from "@/components/store-settings/use-store-action";
import OptionSelect from "@/components/store-settings/option-select";
import { MEMBER_ROLES, type MemberRole } from "@/types/my-store";
import type { FieldErrors } from "@/lib/api/errors";

type By = "phone" | "email";

// Someone who already has an account, by phone or email, with a role. The
// API says when no account matches (no_account) or the plan is full
export default function InviteDialog({ open, onOpenChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("Dashboard.team.form");
  const handle = useStoreAction();
  const [pending, startTransition] = useTransition();
  const [by, setBy] = useState<By>("phone");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState<MemberRole>("seller");
  const [errors, setErrors] = useState<FieldErrors>({});

  function send() {
    const value = contact.trim();
    startTransition(async () => {
      const result = await inviteMember(by === "phone" ? { phone: value, role } : { email: value, role });
      if (handle(result, setErrors)) {
        setContact("");
        setErrors({});
        onOpenChange(false);
      }
    });
  }

  const error = asFieldError(errors[by]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white text-foreground sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("inviteTitle")}</DialogTitle>
          <DialogDescription>{t("inviteDescription")}</DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div role="radiogroup" aria-label={t("by")} className="grid grid-cols-2 gap-2">
            {(["phone", "email"] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={by === option}
                onClick={() => {
                  setBy(option);
                  setContact("");
                  setErrors({});
                }}
                className={cn(optionClass, by === option ? optionActiveClass : optionIdleClass)}
              >
                {t(option)}
              </button>
            ))}
          </div>

          <LabeledField id={by} label={t(by)} error={error} labelClassName={labelClass}>
            <Input
              {...fieldA11yProps(by, error)}
              type={by === "phone" ? "tel" : "email"}
              dir="ltr"
              autoComplete="off"
              placeholder={by === "phone" ? "+971 50 123 4567" : "name@example.com"}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className={controlClass}
            />
          </LabeledField>
          {by === "phone" && <p className="-mt-2 text-xs text-muted-foreground">{t("phoneHint")}</p>}

          <div>
            <label htmlFor="invite-role" className={labelClass}>{t("role")}</label>
            <OptionSelect
              id="invite-role"
              value={role}
              onChange={(value) => setRole(value as MemberRole)}
              options={MEMBER_ROLES.map((r) => ({ value: r, label: t(`roleNames.${r}`) }))}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className={cancelClass}>
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={pending || !contact.trim()} className={submitClass}>
              {pending && <Spinner />}
              {t("send")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
