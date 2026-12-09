import { getFormatter, getTranslations } from "next-intl/server";
import { cancelSubscription, requestRefund } from "@/lib/billing-actions";
import type { StoreSubscription } from "@/types/billing";
import ConfirmAction from "./confirm-action";

// Cancel at period end (while it would renew) and ask for a refund (only
// until refundable_until, 7 days after the first payment)
export default async function PlanActions({ sub }: { sub: StoreSubscription }) {
  const [t, format] = await Promise.all([
    getTranslations("Dashboard.billing"),
    getFormatter(),
  ]);

  const renews =
    (sub.status === "active" || sub.status === "trialing") && !sub.cancel_at_period_end;
  // A server component renders per request, so "now" is the request time
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const refundUntil =
    sub.refundable_until && new Date(sub.refundable_until).getTime() > now
      ? format.dateTime(new Date(sub.refundable_until), { dateStyle: "medium" })
      : null;

  if (!renews && !refundUntil) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#e2d9c6] pt-4">
      {refundUntil && (
        <ConfirmAction
          run={requestRefund}
          copy={{
            action: t("refund.action"),
            title: t("refund.title"),
            body: t("refund.body", { date: refundUntil }),
            confirm: t("refund.confirm"),
          }}
        />
      )}
      {renews && (
        <ConfirmAction
          danger
          run={cancelSubscription}
          copy={{
            action: t("cancel.action"),
            title: t("cancel.title"),
            body: t("cancel.body"),
            confirm: t("cancel.confirm"),
          }}
        />
      )}
    </div>
  );
}
