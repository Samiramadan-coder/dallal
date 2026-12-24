"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { cancelClass, controlClass, submitClass } from "@/components/account/profile/styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { setAppointment } from "@/lib/store-deal-actions";
import type { SellAppointment } from "@/types/sell-request";
import { useOfferAction } from "./use-offer-action";

// One of the store's approved branches, where the seller brings the piece
export type AppointmentBranch = { id: number; name: string | null; address: string | null };

// "YYYY-MM-DDTHH:MM" in the browser's time zone, as datetime-local wants it
function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// The store or the seller sets the visit, and can change it until the
// final price. Only the store picks the branch
export default function AppointmentForm({
  dealId,
  appointment,
  branches,
  as = "store",
}: {
  dealId: number;
  appointment: SellAppointment | null;
  branches: AppointmentBranch[];
  as?: "store" | "seller";
}) {
  const t = useTranslations("Account.sellRequests.deal.storeActions.appointment");
  const { pending, run } = useOfferAction();
  // Collapsed behind "change" once an appointment exists
  const [open, setOpen] = useState(!appointment);
  const [at, setAt] = useState(appointment ? toLocalInput(new Date(appointment.at)) : "");
  const [branch, setBranch] = useState(String(appointment?.branch?.id ?? (branches.length === 1 ? branches[0].id : "")));
  const [note, setNote] = useState(appointment?.note ?? "");
  // When the form opened, moved on at each submit: a form left open can
  // hold a time that has since passed. The action checks it again
  const [now, setNow] = useState(() => Date.now());
  // The API's message for the time, e.g. outside the branch's hours
  const [atError, setAtError] = useState<string | null>(null);
  const time = at ? new Date(at).getTime() : NaN;
  const past = Number.isFinite(time) && time <= now;
  const valid = Number.isFinite(time) && !past;
  const error = past ? t("past") : atError;

  if (!open) {
    return (
      <Button type="button" variant="outline" onClick={() => setOpen(true)} className={`${cancelClass} mt-4 cursor-pointer`}>
        {t("change")}
      </Button>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const current = Date.now();
    setNow(current);
    if (!valid || time <= current) return;
    const branchId = branch ? Number(branch) : null;
    run(() => setAppointment(dealId, new Date(at).toISOString(), branchId, note, as), {
      done: () => setOpen(false),
      onFieldErrors: (errors) => setAtError(errors.at ?? null),
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-3 rounded-xl border border-[#d5e2dc] px-4 py-4">
      <h3 className="text-sm font-bold text-foreground">{t("title")}</h3>

      <label htmlFor={`appointment-at-${dealId}`} className="text-sm text-foreground">
        {t("at")}
      </label>
      <Input
        id={`appointment-at-${dealId}`}
        type="datetime-local"
        value={at}
        min={toLocalInput(new Date(now))}
        onChange={(event) => {
          setAt(event.target.value);
          setAtError(null);
        }}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `appointment-at-error-${dealId}` : undefined}
        // Local time: the server renders it in its own time zone
        suppressHydrationWarning
        className={controlClass}
      />
      {error && (
        <p id={`appointment-at-error-${dealId}`} className="text-xs text-destructive">
          {error}
        </p>
      )}

      {branches.length > 0 && (
        <Select value={branch} onValueChange={setBranch}>
          <SelectTrigger
            aria-label={t("branch")}
            className="h-12 w-full rounded-xl border-[#dbe7e1] bg-white px-3 text-[15px] data-[size=default]:h-12"
          >
            <SelectValue placeholder={t("branchPlaceholder")} />
          </SelectTrigger>
          <SelectContent position="popper">
            {branches.map((item) => (
              <SelectItem key={item.id} value={String(item.id)}>
                {[item.name, item.address].filter(Boolean).join(" · ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Textarea
        aria-label={t(as === "seller" ? "noteStore" : "note")}
        placeholder={t(as === "seller" ? "noteStore" : "note")}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={500}
        className="min-h-16 rounded-xl border-[#dbe7e1] bg-white px-4 py-3 text-[15px] shadow-none"
      />

      <div className="flex flex-wrap justify-end gap-3">
        {appointment && (
          <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending} className={cancelClass}>
            {t("close")}
          </Button>
        )}
        <Button type="submit" disabled={pending || !valid} className={`${submitClass} cursor-pointer`}>
          {pending && <Spinner />}
          {t(appointment ? "save" : "set")}
        </Button>
      </div>
    </form>
  );
}
