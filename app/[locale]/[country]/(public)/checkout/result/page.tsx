import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPlans } from "@/lib/api/plans";
import { getMySubscription } from "@/lib/api/billing";
import { requireStore } from "@/lib/store-session";
import { OWNER_ONLY } from "@/types/my-store";
import BoostResult from "@/components/boost/boost-result";
import { BILLING_HREF, checkoutHref } from "@/lib/plan-change";
import { STORE_HOME } from "@/constants/account-menu";
import { planName } from "@/components/packages/plan-name";
import PaymentResult, { type PaymentState } from "@/components/checkout/payment-result";
import RefreshUntilSettled from "@/components/checkout/refresh-until-settled";
import type { StoreSubscription } from "@/types/billing";
import type { BillingCycle } from "@/types/plans";

// Private page: keep it out of search results
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Checkout.result");
  return { title: t("title"), robots: { index: false, follow: false } };
}

const CYCLES: readonly string[] = ["monthly", "yearly"];
// What the gateway may append when the payment didn't go through
const FAILED = ["failed", "failure", "declined", "cancelled", "canceled", "error"];

const param = (value: string | string[] | undefined) =>
  typeof value === "string" ? value.toLowerCase() : undefined;

// Paid only when the store's subscription says so, never from the URL alone,
// so an edited link can't show a payment that didn't happen. A store still
// on its trial (no cycle yet) hasn't paid: it may be paying for that plan now
function paymentState(
  sub: StoreSubscription | null,
  plan: string,
  cycle: BillingCycle,
  status: string | undefined,
): PaymentState {
  const paid =
    sub && sub.plan === plan && sub.cycle === cycle && sub.status === "active";
  if (paid) return "success";
  if (status && FAILED.includes(status)) return "failure";
  return "pending";
}

// /checkout/result?item=plan&plan=gold&cycle=monthly: where the gateway
// sends the user back after paying (the return_url of POST .../subscription)
export default async function Page({
  searchParams,
}: PageProps<"/[locale]/[country]/checkout/result">) {
  const query = await searchParams;
  if (query.item === "boost") return <BoostResult query={query} />;

  const { store } = await requireStore(OWNER_ONLY);
  const planKey = param(query.plan) ?? "";
  const cycle = (CYCLES.includes(param(query.cycle) ?? "") ? param(query.cycle) : "monthly") as BillingCycle;

  const [t, tPlans, format, plans, sub] = await Promise.all([
    getTranslations("Checkout"),
    getTranslations("Packages"),
    getFormatter(),
    getPlans(),
    getMySubscription(store.id),
  ]);
  const state = paymentState(sub, planKey, cycle, param(query.status) ?? param(query.result));
  const name = planName(tPlans, planKey, plans.find((p) => p.key === planKey)?.name ?? planKey);

  const primary =
    "inline-flex items-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-background hover:bg-[#E8D5A0]";
  const secondary =
    "inline-flex items-center rounded-xl border border-[#e2d9c6] px-6 py-3 text-sm font-semibold text-foreground hover:border-primary/50";
  const toBilling = (className: string) => (
    <Link href={BILLING_HREF} className={className}>
      {t("back")}
    </Link>
  );

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 max-w-xl px-4 py-10 sm:px-6 md:py-14">
        {state === "success" && (
          <PaymentResult
            state="success"
            title={t("result.success.title")}
            body={t("result.success.body", { plan: name })}
            actions={
              <>
                {toBilling(primary)}
                <Link href={STORE_HOME} className={secondary}>
                  {t("result.toDashboard")}
                </Link>
              </>
            }
          >
            {sub?.current_period_end && (
              <p className="text-sm text-muted-foreground">
                {t("result.success.renewsOn", {
                  date: format.dateTime(new Date(sub.current_period_end), { dateStyle: "medium" }),
                })}
              </p>
            )}
          </PaymentResult>
        )}
        {state === "failure" && (
          <PaymentResult
            state="failure"
            title={t("result.failure.title")}
            body={t("result.failure.body")}
            actions={
              <>
                {planKey && (
                  <Link href={checkoutHref(planKey, cycle)} className={primary}>
                    {t("result.tryAgain")}
                  </Link>
                )}
                {toBilling(secondary)}
              </>
            }
          />
        )}
        {state === "pending" && (
          <PaymentResult
            state="pending"
            title={t("result.pending.title")}
            body={t("result.pending.body")}
            actions={toBilling(secondary)}
          >
            <RefreshUntilSettled slow={t("result.pending.slow")} />
          </PaymentResult>
        )}
      </div>
    </div>
  );
}
