import { EyeOff } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { SUPPORT_HREF } from "@/constants/support";
import { Link } from "@/i18n/navigation";

// Above every dashboard page while buyers can't see the store (suspended,
// paused…): the pages themselves still work, so nothing else says it
export default async function StoreHiddenBanner({
  storeName,
  planPaused,
}: {
  storeName: string;
  // The owner's plan stopped: renewing it is what they can do about it
  planPaused: boolean;
}) {
  const t = await getTranslations("Dashboard.hiddenStore");

  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[#ecdcae] bg-[#fbf5e6] px-5 py-4"
    >
      <EyeOff aria-hidden className="size-5 shrink-0 text-[#8a6a1f]" />
      <div className="min-w-0 flex-1 basis-60 text-sm leading-relaxed">
        <p className="font-bold text-[#1A1A14]">{t("title")}</p>
        <p className="text-[#4A4840]">{t(planPaused ? "planPaused" : "body", { name: storeName })}</p>
      </div>
      <Link
        href={planPaused ? "/dashboard/billing" : `${SUPPORT_HREF}#contact`}
        className="inline-flex h-10 items-center rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white hover:opacity-90"
      >
        {t(planPaused ? "renew" : "contact")}
      </Link>
    </div>
  );
}
