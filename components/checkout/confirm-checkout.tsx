"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { subscribe } from "@/lib/billing-actions";
import { BILLING_HREF } from "@/lib/plan-change";
import type { BillingCycle } from "@/types/plans";

type Props = { plan: string; cycle: BillingCycle; label: string };

// Sends the change: a payment opens the gateway's page; a downgrade has
// none (the API schedules it), so we go back to billing, which shows it
export default function ConfirmCheckout({ plan, cycle, label }: Props) {
  const t = useTranslations("Dashboard.billing");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      setError(null);
      const res = await subscribe(plan, cycle);
      if (!res.ok) return setError(res.message);
      if (res.data.checkoutUrl) return window.location.assign(res.data.checkoutUrl);
      toast.success(res.data.message ?? t("scheduled"));
      router.push(BILLING_HREF);
    });

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={submit}
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-background transition-colors hover:bg-[#E8D5A0] disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {label}
      </button>
    </div>
  );
}
