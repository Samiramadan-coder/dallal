import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireStore } from "@/lib/store-session";
import { getPlans } from "@/lib/api/plans";
import { getMyBilling, getMyInvoices, getMySubscription } from "@/lib/api/billing";
import AccountPageHeader from "@/components/account/page-header";
import CurrentPlan from "@/components/billing/current-plan";
import ChangePlan from "@/components/billing/change-plan";
import PaymentMethods from "@/components/billing/payment-methods";
import InvoicesTable from "@/components/billing/invoices-table";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.billing");
  return { title: t("title") };
}

export default async function Page({ searchParams }: PageProps<"/[locale]/[country]/dashboard/billing">) {
  const { store } = await requireStore();
  const { page } = await searchParams;
  const invoicePage = Math.max(1, Number.parseInt(String(page ?? "1"), 10) || 1);

  const [t, plans, sub, billing, invoices] = await Promise.all([
    getTranslations("Dashboard.pages.billing"),
    getPlans(),
    getMySubscription(store.id),
    getMyBilling(),
    getMyInvoices(invoicePage),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <AccountPageHeader
        eyebrow={store.name}
        title={t("title")}
        description={t("description")}
      />
      {sub && <CurrentPlan sub={sub} />}
      {plans.length > 0 && (
        <ChangePlan
          plans={plans}
          current={sub?.plan ?? null}
          currentCycle={sub?.cycle ?? null}
          renew={["past_due", "grace", "paused", "cancelled"].includes(sub?.status ?? "")}
        />
      )}
      {billing && <PaymentMethods cards={billing.payment_methods} />}
      {invoices && <InvoicesTable page={invoices} />}
    </div>
  );
}
