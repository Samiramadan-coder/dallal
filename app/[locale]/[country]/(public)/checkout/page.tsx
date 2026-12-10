import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { redirect } from "@/i18n/server-navigation";
import { getPlans } from "@/lib/api/plans";
import { getMySubscription } from "@/lib/api/billing";
import { requireStore } from "@/lib/store-session";
import { OWNER_ONLY } from "@/types/my-store";
import { BILLING_HREF, changePays, planChange } from "@/lib/plan-change";
import OrderSummary from "@/components/checkout/order-summary";
import ConfirmCheckout from "@/components/checkout/confirm-checkout";
import type { BillingCycle } from "@/types/plans";

// Private page: keep it out of search results
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Checkout");
  return { title: t("title"), robots: { index: false, follow: false } };
}

const CYCLES: readonly string[] = ["monthly", "yearly"];

// /checkout?item=plan&plan=gold&cycle=monthly: the order summary before the
// gateway's payment page, or the confirmation of a downgrade.
// item=boost waits for the boosts API
export default async function Page({ searchParams }: PageProps<"/[locale]/[country]/checkout">) {
  const { store } = await requireStore(OWNER_ONLY);
  const { item, plan: planKey, cycle } = await searchParams;
  const t = await getTranslations("Checkout");

  if (item !== "plan") {
    return (
      <Shell title={t("title")}>
        <p className="rounded-2xl border border-[#e2d9c6] bg-white p-6 text-sm text-muted-foreground">
          {t("unavailable")}
        </p>
      </Shell>
    );
  }

  const [plans, sub] = await Promise.all([getPlans(), getMySubscription(store.id)]);
  const plan = plans.find((p) => p.key === planKey);
  const current = sub && { plan: sub.plan, cycle: sub.cycle, status: sub.status };
  const change =
    plan && typeof cycle === "string" && CYCLES.includes(cycle)
      ? planChange(plans, current, plan.key, cycle as BillingCycle)
      : null;

  // A wrong link, or the plan the store already has
  if (!plan || !change || change === "current") {
    return redirect({ href: BILLING_HREF, locale: await getLocale() });
  }

  const pays = changePays(change, current);
  const billingCycle = cycle as BillingCycle;

  return (
    <Shell title={t("title")} eyebrow={store.name}>
      <OrderSummary plan={plan} cycle={billingCycle} change={change} pays={pays} sub={sub} />
      <ConfirmCheckout
        plan={plan.key}
        cycle={billingCycle}
        label={t(pays ? "pay" : "confirmDowngrade")}
      />
      {pays && <p className="text-center text-xs text-muted-foreground">{t("gatewayNote")}</p>}
      <Link
        href={BILLING_HREF}
        className="text-center text-sm font-semibold text-[#1B6B4A] hover:underline"
      >
        {t("back")}
      </Link>
    </Shell>
  );
}

function Shell({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 flex max-w-xl flex-col gap-5 px-4 py-10 sm:px-6 md:py-14">
        <div>
          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-1 text-2xl font-bold text-foreground">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
