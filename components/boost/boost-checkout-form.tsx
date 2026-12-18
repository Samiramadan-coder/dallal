"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { toast } from "@/lib/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { boostListing } from "@/lib/boost-actions";
import { listingsHref } from "@/lib/boost";
import Spin from "@/components/motion/spin";
import type { BoostPrice } from "@/types/boost";
import type { ListingMode } from "@/types/listing";
import BoostSummary from "./boost-summary";

type Props = {
  mode: ListingMode;
  listing: { id: number; title: string };
  boost: BoostPrice;
  vatRate: number;
  includesVat: boolean;
  // Free Featured left this month (a Featured only); 0 for none
  freeLeft: number;
  endsAt: string | null;
};

// The card checkout of one boost: use a free Featured when there is one
// (nothing to pay), agree to the terms, then confirm. A card goes on to the
// gateway's page; a free Featured starts at once
export default function BoostCheckoutForm({ mode, listing, boost, vatRate, includesVat, freeLeft, endsAt }: Props) {
  const t = useTranslations("Boost.checkout");
  const router = useRouter();
  const canFree = boost.free_featured && freeLeft > 0;
  const [free, setFree] = useState(canFree);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      setError(null);
      const res = await boostListing(mode, listing.id, boost.type, free ? "free_featured" : "card");
      if (!res.ok) return setError(res.message);
      if (res.data.checkoutUrl) return window.location.assign(res.data.checkoutUrl);
      toast.success(res.data.message ?? t("started"));
      router.push(listingsHref(mode));
    });

  return (
    <div className="grid items-start gap-5 md:grid-cols-[1fr_20rem]">
      <section className="flex flex-col gap-5 rounded-2xl border border-[#e2d9c6] bg-white p-6">
        {canFree && (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={free}
              onChange={(event) => setFree(event.target.checked)}
              className="size-4 accent-[#1B6B4A]"
            />
            {t("useFree", { left: freeLeft })}
          </label>
        )}

        <div>
          <h2 className="text-lg font-bold text-foreground">{t("payment")}</h2>
          <p className="mt-3 rounded-xl bg-[rgba(27,107,74,0.08)] px-4 py-3 text-sm text-[#1B6B4A]">
            {free ? t("included") : t("gatewayNote")}
          </p>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="size-4 accent-[#1B6B4A]"
          />
          <span>
            {t("agree")}{" "}
            <Link href="/legal/terms" target="_blank" className="font-semibold text-[#1B6B4A] underline">
              {t("terms")}
            </Link>
          </span>
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={pending || !agreed}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#155a3d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && <Spin className="size-4" />}
          {t(free ? "confirm" : "pay")}
        </button>
        <Link href={listingsHref(mode)} className="text-center text-sm font-semibold text-[#1B6B4A] hover:underline">
          {t("back")}
        </Link>
      </section>

      <BoostSummary
        boost={boost}
        listingTitle={listing.title}
        vatRate={vatRate}
        includesVat={includesVat}
        free={free}
        endsAt={endsAt}
      />
    </div>
  );
}
