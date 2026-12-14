"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { EASE } from "@/components/motion/reveal";
import { Stagger } from "@/components/motion/stagger";
import { chooseSellOffer } from "@/lib/sell-request-actions";
import { cn } from "@/lib/utils";
import type { SellOffer } from "@/types/sell-request";
import OfferCard from "./offer-card";
import { useAccountAction } from "@/components/account/use-account-action";

const SORTS = ["highest", "rated", "nearest"] as const;
type Sort = (typeof SORTS)[number];

// The API answers them all, best price first: the other orders only re-sort
function sorted(offers: SellOffer[], sort: Sort): SellOffer[] {
  if (sort === "highest") return offers;
  return [...offers].sort((a, b) =>
    sort === "rated"
      ? (b.store.rating.average ?? 0) - (a.store.rating.average ?? 0)
      : (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity),
  );
}

export default function OffersList({
  requestId,
  offers,
  goldValue,
  open,
}: {
  requestId: number;
  offers: SellOffer[];
  goldValue: number | null;
  // Only an open request takes a choice
  open: boolean;
}) {
  const t = useTranslations("Account.sellRequests.offers");
  const [sort, setSort] = useState<Sort>("highest");
  const [chosen, setChosen] = useState<SellOffer | null>(null);
  const { pending, run } = useAccountAction();

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground ltr:font-playfair">{t("title", { count: offers.length })}</h2>
        {offers.length > 1 && (
          <div className="flex gap-1 rounded-xl border border-[#e2d9c6] bg-white p-1">
            {SORTS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={sort === item}
                onClick={() => setSort(item)}
                className={cn(
                  "relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors duration-200",
                  sort === item ? "text-white" : "text-muted-foreground hover:bg-[#f4f8f6] hover:text-foreground",
                )}
              >
                {/* The highlight slides to the chosen order */}
                {sort === item && (
                  <motion.span
                    layoutId={`offer-sort-${requestId}`}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="absolute inset-0 rounded-lg bg-[#0F4A31]"
                    aria-hidden
                  />
                )}
                <span className="relative">{t(`sort.${item}`)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {offers.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <Stagger className="flex flex-col gap-3">
          {sorted(offers, sort).map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              goldValue={goldValue}
              onAccept={open && offer.status === "active" ? () => setChosen(offer) : undefined}
            />
          ))}
        </Stagger>
      )}

      <ConfirmDialog
        open={chosen !== null}
        onOpenChange={(next) => !next && setChosen(null)}
        title={t("confirm.title")}
        body={chosen ? t("confirm.body", { store: chosen.store.name, amount: chosen.amount.formatted }) : ""}
        cancel={t("confirm.cancel")}
        confirm={t("confirm.accept")}
        pending={pending}
        onConfirm={() => chosen && run(() => chooseSellOffer(requestId, chosen.id), () => setChosen(null))}
      />
    </section>
  );
}
