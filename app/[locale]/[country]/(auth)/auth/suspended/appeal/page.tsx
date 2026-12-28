import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import AppealForm from "@/components/account-hold/appeal-form";
import AppealThread from "@/components/account-hold/appeal-thread";
import HoldExpired from "@/components/account-hold/hold-expired";
import { Link } from "@/i18n/navigation";
import { redirect } from "@/i18n/server-navigation";
import { getAccountHold, getAppeal } from "@/lib/api/account-hold";
import { ACCOUNT_HOLD_PATH, SIGN_IN_PATH } from "@/lib/auth-routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.Hold.appeal");
  return { title: t("title"), robots: { index: false, follow: false } };
}

// The appeal of a suspended or banned account: the short form, then the
// ticket with support's replies. Everything goes with the support token
export default async function Page() {
  const hold = await getAccountHold();
  if (!hold) {
    return redirect({ href: SIGN_IN_PATH, locale: await getLocale() });
  }

  const [t, appeal] = await Promise.all([
    getTranslations("Auth.Hold"),
    getAppeal(),
  ]);

  let content: React.ReactNode;
  if (appeal.kind === "expired") content = <HoldExpired />;
  else if (appeal.kind === "error") {
    content = (
      <p role="alert" className="rounded-xl bg-[#fbf0ec] px-4 py-3 text-sm text-[#B4462F]">
        {t("appeal.loadError")}
      </p>
    );
  } else if (appeal.ticket && appeal.ticket.status !== "closed") {
    content = <AppealThread ticket={appeal.ticket} />;
  } else if (hold.appealAllowed === false) {
    // Once per sanction (appeal_used): the closed one stays readable
    content = (
      <>
        {appeal.ticket && <AppealThread ticket={appeal.ticket} />}
        <p className="rounded-xl bg-[#f7f4ee] px-4 py-3 text-sm text-[#4A4840]">{t("appealNotAllowed")}</p>
      </>
    );
  } else {
    // None yet, or the last one was closed: it stays readable above a new one
    content = (
      <>
        {appeal.ticket && <AppealThread ticket={appeal.ticket} />}
        <AppealForm again={Boolean(appeal.ticket)} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={ACCOUNT_HOLD_PATH}
        className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#1B6B4A] hover:underline"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t(hold.status === "banned" ? "appeal.backBanned" : "appeal.back")}
      </Link>
      {content}
    </div>
  );
}
