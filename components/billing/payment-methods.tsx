import { getTranslations } from "next-intl/server";
import { CreditCard } from "lucide-react";
import { removePaymentMethod } from "@/lib/billing-actions";
import type { PaymentMethod } from "@/types/billing";
import ConfirmAction from "./confirm-action";

// The cards saved at the gateway for renewals. A card is added by paying
// with "save card" on the gateway's page, so there is no "add" here
export default async function PaymentMethods({ cards }: { cards: PaymentMethod[] }) {
  const t = await getTranslations("Dashboard.billing.cards");

  return (
    <section className="rounded-2xl border border-[#e2d9c6] bg-white p-6">
      <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>
      {cards.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-[#e2d9c6]">
          {cards.map((card) => (
            <li key={card.id} className="flex flex-wrap items-center gap-3 py-3">
              <CreditCard className="size-5 text-muted-foreground" />
              <span className="font-semibold text-foreground" dir="ltr">
                {card.brand.toUpperCase()} •••• {card.last4}
              </span>
              <span className="text-sm text-muted-foreground">
                {t("expires", { date: card.expiry })}
              </span>
              {card.is_default && (
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  {t("default")}
                </span>
              )}
              <ConfirmAction
                danger
                className="ms-auto"
                run={removePaymentMethod.bind(null, card.id)}
                copy={{
                  action: t("remove.action"),
                  title: t("remove.title"),
                  body: t("remove.body", { last4: card.last4 }),
                  confirm: t("remove.confirm"),
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
