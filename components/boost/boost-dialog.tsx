"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { boostCheckoutHref, payOptions } from "@/lib/boost";
import { boostListing } from "@/lib/boost-actions";
import { useListingResult } from "@/components/my-listings/use-listing-result";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cancelClass, submitClass } from "@/components/account/profile/styles";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BoostContext, BoostPayWith, BoostType } from "@/types/boost";
import type { ListingMode } from "@/types/listing";
import BoostOption from "./boost-option";

// Pick a boost for a live listing and how to pay: plan credits or a free
// Featured start it at once; a card goes on to the checkout
export default function BoostDialog({
  listing,
  mode,
  context,
  onClose,
}: {
  listing: { id: number; title: string };
  mode: ListingMode;
  context: BoostContext;
  onClose: () => void;
}) {
  const t = useTranslations("Boost");
  const router = useRouter();
  const handle = useListingResult(mode);
  const [pending, startTransition] = useTransition();
  const { prices, credits } = context;
  const [type, setType] = useState<BoostType>(prices.boosts[0].type);
  const [chosen, setChosen] = useState<BoostPayWith | null>(null);

  const boost = prices.boosts.find((item) => item.type === type) ?? prices.boosts[0];
  const options = payOptions(boost, credits);
  // The first way that works, unless another was picked and still works
  const payWith =
    options.find((option) => option.pay === chosen && option.enabled)?.pay ??
    options.find((option) => option.enabled)?.pay ??
    "card";

  function confirm() {
    if (payWith === "card") return router.push(boostCheckoutHref(listing.id, type, mode));
    startTransition(async () => {
      if (handle(await boostListing(mode, listing.id, type, payWith))) onClose();
    });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white text-foreground">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{listing.title}</DialogDescription>
        </DialogHeader>

        <div role="radiogroup" aria-label={t("pickType")} className="flex flex-col gap-2.5">
          {prices.boosts.map((item) => (
            <BoostOption
              key={item.type}
              boost={item}
              selected={item.type === type}
              showCredits={!!credits}
              onSelect={() => setType(item.type)}
            />
          ))}
        </div>

        {credits && (
          <p className="rounded-lg bg-[#f7f4ee] px-3 py-2 text-xs text-[#4A4840]">
            {t("balance", { boost: credits.boost, featured: credits.featured })}
          </p>
        )}

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-bold text-foreground">{t("payWith")}</legend>
          {options.map(({ pay, enabled }) => (
            <label
              key={pay}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#e2d9c6] px-3 py-2 text-sm",
                !enabled && "cursor-not-allowed opacity-50",
              )}
            >
              <input
                type="radio"
                name="pay-with"
                checked={payWith === pay}
                disabled={!enabled}
                onChange={() => setChosen(pay)}
                className="accent-[#1B6B4A]"
              />
              <span className="flex-1">
                {t(`pay.${pay}`, { count: boost.credits })}
                {!enabled && pay !== "card" && (
                  <span className="block text-xs text-muted-foreground">
                    {t(pay === "credits" ? "notEnough" : "noFreeLeft")}
                  </span>
                )}
              </span>
            </label>
          ))}
        </fieldset>

        <p className="text-xs text-muted-foreground">{t("nonRefundable")}</p>

        <div className="flex justify-end gap-2">
          <Button variant="outline" className={cancelClass} onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button disabled={pending} onClick={confirm} className={submitClass}>
            {pending && <Spinner />}
            {t(payWith === "card" ? "continue" : "confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
