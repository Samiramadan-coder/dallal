import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import AccountHoldCard from "@/components/account-hold/hold-card";
import { redirect } from "@/i18n/server-navigation";
import { getAccountHold } from "@/lib/api/account-hold";
import { SIGN_IN_PATH } from "@/lib/auth-routes";

export async function generateMetadata(): Promise<Metadata> {
  const [t, hold] = await Promise.all([
    getTranslations("Auth.Hold"),
    getAccountHold(),
  ]);
  return {
    title: t(hold?.status === "banned" ? "metaTitleBanned" : "metaTitle"),
    robots: { index: false, follow: false },
  };
}

// Where a suspended or banned account's sign-in lands (DH-150): why, until
// when, and the way to appeal. Without the hold cookie: back to sign-in
export default async function Page() {
  const hold = await getAccountHold();
  if (!hold) {
    return redirect({ href: SIGN_IN_PATH, locale: await getLocale() });
  }

  return <AccountHoldCard hold={hold} />;
}
