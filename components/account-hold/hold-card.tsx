import { Ban, CirclePause, MessageSquareWarning } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { AccountHold } from "@/lib/api/account-hold";
import { APPEAL_PATH } from "@/lib/auth-routes";

// Suspended: the reason and the end date. Banned: the reason, no date.
// Both can appeal while the support-only token lasts
export default async function AccountHoldCard({ hold }: { hold: AccountHold }) {
  const [t, format] = await Promise.all([
    getTranslations("Auth.Hold"),
    getFormatter(),
  ]);
  const banned = hold.status === "banned";
  const Icon = banned ? Ban : CirclePause;

  return (
    <section aria-labelledby="hold-title" className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#fbf0ec] text-[#B4462F]">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 id="hold-title" className="text-xl font-bold text-foreground">
            {t(banned ? "banned.title" : "suspended.title")}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t(banned ? "banned.body" : "suspended.body")}
          </p>
        </div>
      </div>

      <dl className="flex flex-col gap-3 rounded-2xl border border-[#efe8db] bg-white p-4 text-sm">
        <div>
          <dt className="text-xs font-semibold text-muted-foreground">{t("reason")}</dt>
          <dd className="mt-0.5 whitespace-pre-line text-foreground">
            {hold.reason ?? t("noReason")}
          </dd>
        </div>
        {!banned && (
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">{t("until")}</dt>
            <dd className="mt-0.5 text-foreground">
              {hold.until ? (
                <time dateTime={hold.until}>
                  {format.dateTime(new Date(hold.until), {
                    dateStyle: "long",
                    timeStyle: "short",
                  })}
                </time>
              ) : (
                t("noEnd")
              )}
            </dd>
          </div>
        )}
      </dl>

      {hold.token ? (
        <Link
          href={APPEAL_PATH}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-5 text-sm font-bold text-white hover:opacity-90"
        >
          <MessageSquareWarning className="size-4" aria-hidden />
          {t("appealButton")}
        </Link>
      ) : (
        <p className="rounded-xl bg-[#f7f4ee] px-4 py-3 text-sm text-[#4A4840]">
          {t("noAppeal")}
        </p>
      )}

      <Link
        href="/"
        className="text-center text-sm font-semibold text-[#1B6B4A] hover:underline"
      >
        {t("home")}
      </Link>
    </section>
  );
}
