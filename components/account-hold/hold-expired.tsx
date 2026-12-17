import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { SIGN_IN_PATH } from "@/lib/auth-routes";

// The support-only token ran out (or never came): signing in again with
// the same account gives a new one
export default async function HoldExpired() {
  const t = await getTranslations("Auth.Hold.expired");

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[#efe8db] bg-white p-5 text-sm">
      <p className="font-bold text-foreground">{t("title")}</p>
      <p className="text-muted-foreground">{t("body")}</p>
      <Link
        href={SIGN_IN_PATH}
        className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0F4A31] px-5 font-bold text-white hover:opacity-90"
      >
        {t("signIn")}
      </Link>
    </div>
  );
}
