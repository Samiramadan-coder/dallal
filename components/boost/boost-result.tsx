import { getFormatter, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { getActiveBoosts } from "@/lib/api/boosts";
import { boostCheckoutHref, listingsHref } from "@/lib/boost";
import { requireStore } from "@/lib/store-session";
import { LISTING_EDITORS } from "@/types/my-store";
import { isBoostType } from "@/types/boost";
import type { ListingMode } from "@/types/listing";
import PaymentResult, { type PaymentState } from "@/components/checkout/payment-result";
import RefreshUntilSettled from "@/components/checkout/refresh-until-settled";

const one = (value: string | string[] | undefined) =>
  typeof value === "string" ? value.toLowerCase() : "";

// What the gateway may append when the payment didn't go through
const FAILED = ["failed", "failure", "declined", "cancelled", "canceled", "error"];

const primary =
  "inline-flex items-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-background hover:bg-[#E8D5A0]";
const secondary =
  "inline-flex items-center rounded-xl border border-[#e2d9c6] px-6 py-3 text-sm font-semibold text-foreground hover:border-primary/50";

// /checkout/result?item=boost&listing=12&type=featured&mode=store: where the
// gateway sends the user back after paying a boost (the return_url of
// POST /listings/{id}/boost). Paid only when the boost is running, never
// from the URL alone, so an edited link can't show a payment that didn't happen
export default async function BoostResult({
  query,
}: {
  query: Record<string, string | string[] | undefined>;
}) {
  const mode: ListingMode = one(query.mode) === "personal" ? "personal" : "store";
  const type = one(query.type);
  const listingId = Number(one(query.listing));
  if (mode === "store") await requireStore(LISTING_EDITORS);

  const [t, format, boosts] = await Promise.all([
    getTranslations("Boost.result"),
    getFormatter(),
    getActiveBoosts(mode),
  ]);
  const running = boosts.find((boost) => boost.listing.id === listingId && boost.type === type);
  const status = one(query.status) || one(query.result);
  const state: PaymentState = running ? "success" : FAILED.includes(status) ? "failure" : "pending";
  const toListings = (className: string) => (
    <Link href={listingsHref(mode)} className={className}>
      {t("toListings")}
    </Link>
  );

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 max-w-xl px-4 py-10 sm:px-6 md:py-14">
        {state === "success" && running && (
          <PaymentResult
            state="success"
            title={t("success.title")}
            body={t("success.body", { boost: running.type_label })}
            actions={toListings(primary)}
          >
            {running.ends_at && running.type !== "bump" && (
              <p className="text-sm text-muted-foreground">
                {t("success.endsOn", { date: format.dateTime(new Date(running.ends_at), { dateStyle: "medium" }) })}
              </p>
            )}
          </PaymentResult>
        )}
        {state === "failure" && (
          <PaymentResult
            state="failure"
            title={t("failure.title")}
            body={t("failure.body")}
            actions={
              <>
                {isBoostType(type) && listingId > 0 && (
                  <Link href={boostCheckoutHref(listingId, type, mode)} className={primary}>
                    {t("tryAgain")}
                  </Link>
                )}
                {toListings(secondary)}
              </>
            }
          />
        )}
        {state === "pending" && (
          <PaymentResult
            state="pending"
            title={t("pending.title")}
            body={t("pending.body")}
            actions={toListings(secondary)}
          >
            <RefreshUntilSettled slow={t("pending.slow")} />
          </PaymentResult>
        )}
      </div>
    </div>
  );
}
