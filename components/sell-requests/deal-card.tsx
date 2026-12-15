import { Check, MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { cardClass } from "@/components/account/profile/styles";
import ConfirmPayment from "@/components/account/sell-requests/detail/confirm-payment";
import DealReview from "@/components/account/sell-requests/detail/deal-review";
import AppointmentForm, { type AppointmentBranch } from "@/components/dashboard/sell-requests/appointment-form";
import DealSteps from "@/components/dashboard/sell-requests/deal-steps";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { SellDeal } from "@/types/sell-request";
import AppointmentTime from "./appointment-time";
import PriceChange from "./price-change";

// The chosen offer and how far the sale has got
export default async function DealCard({
  deal,
  side = "seller",
  canAct = true,
  branches = [],
}: {
  deal: SellDeal;
  side?: "seller" | "store";
  // Store viewers only read
  canAct?: boolean;
  // The store's approved branches, for the appointment
  branches?: AppointmentBranch[];
}) {
  const t = await getTranslations("Account.sellRequests.deal");
  const isStore = side === "store";
  const { appointment } = deal;
  const branch = appointment?.branch;
  const steps = [
    { key: "visit", done: !!appointment || !!deal.price_set_at },
    { key: "price", done: !!deal.price_set_at },
    { key: "pay", done: !!deal.purchased_at },
    { key: "confirm", done: !!deal.completed_at },
  ] as const;
  const current = steps.findIndex((step) => !step.done);

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground ltr:font-playfair">
            {isStore
              ? t("storeTitle", { seller: deal.seller?.name ?? t("seller") })
              : t("title", { store: deal.store.name })}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("accepted", { amount: deal.offer_amount.formatted })} · {deal.status_label}
          </p>
          {deal.final_amount && (
            <p className="text-sm font-bold text-[#0F4A31]">{t("final", { amount: deal.final_amount.formatted })}</p>
          )}
        </div>
        {deal.chat_thread_id && (
          <Link
            href={`/${isStore ? "dashboard" : "account"}/messages?thread=${deal.chat_thread_id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d5e2dc] px-4 py-2 text-sm font-bold text-foreground hover:bg-[#f4f8f6]"
          >
            <MessageCircle className="size-4" aria-hidden />
            {t("chat")}
          </Link>
        )}
      </div>

      {appointment && !deal.cancelled_at && (
        <div className="mt-4 rounded-xl bg-[#f4f8f6] px-4 py-3 text-sm text-foreground">
          <p className="font-bold">
            {t("appointment")} <AppointmentTime at={appointment.at} />
          </p>
          {branch && (
            <p className="text-muted-foreground">
              {[branch.name, branch.address, branch.city?.name].filter(Boolean).join(" · ")}
            </p>
          )}
          {appointment.note && <p className="mt-1 italic text-muted-foreground">“{appointment.note}”</p>}
        </div>
      )}

      {!deal.cancelled_at && (
        <ol className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {steps.map((step, index) => (
            <li
              key={step.key}
              aria-current={index === current ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 text-xs font-semibold",
                step.done || index === current ? "text-[#0F4A31]" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full border",
                  step.done
                    ? "border-[#0F4A31] bg-[#0F4A31] text-white"
                    : index === current
                      ? "border-[#C9A24D]"
                      : "border-[#c9c4b6]",
                )}
              >
                {step.done && <Check className="size-3" aria-hidden />}
              </span>
              {t(`${isStore ? "storeSteps" : "steps"}.${step.key}`)}
            </li>
          ))}
        </ol>
      )}

      {!deal.cancelled_at && <PriceChange change={deal.price_change} isStore={isStore} />}

      {/* The seller's last steps: confirm the money, then rate the store */}
      {!isStore && !deal.cancelled_at && deal.purchased_at && !deal.completed_at && (
        <ConfirmPayment dealId={deal.id} amount={(deal.final_amount ?? deal.offer_amount).formatted} />
      )}
      {!isStore && deal.completed_at && <DealReview dealId={deal.id} />}

      {/* The store's steps: the visit until the final price, then paying */}
      {isStore && canAct && !deal.cancelled_at && !deal.price_set_at && (
        <AppointmentForm dealId={deal.id} appointment={appointment} branches={branches} />
      )}
      {isStore && canAct && !deal.cancelled_at && !deal.purchased_at && (
        <DealSteps
          dealId={deal.id}
          offerAmount={deal.offer_amount.amount}
          finalAmount={deal.price_set_at ? (deal.final_amount?.amount ?? null) : null}
          savedReason={deal.price_change?.reason ?? null}
          amountLabel={deal.offer_amount.currency}
        />
      )}
    </section>
  );
}
