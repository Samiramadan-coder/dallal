import type { Metadata } from "next";
import { Camera, CircleCheck, ScanFace } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { isIdVerified, verifyPhase } from "@/lib/kyc";
import { getCurrentUser } from "@/lib/session";
import { getIdTypes, getKycStatus } from "@/lib/api/kyc";
import { getCountryCode } from "@/lib/api/selected-country";
import KycStatusWatcher from "@/components/verify/kyc-status-watcher";
import VerifyDocumentUpload from "@/components/verify/verify-document-upload";
import VerifyHandoff from "@/components/verify/verify-handoff";
import { headingFont } from "@/constants/marketplace";
import { redirect } from "@/i18n/server-navigation";

const PROFILE_PATH = "/account/profile";

// Verified before or turned down: the button says "Try again"
const RETRY_STATUSES = new Set(["rejected", "expired", "revoked"]);

const STEPS = [
  { key: "scan", icon: Camera },
  { key: "details", icon: CircleCheck },
  { key: "selfie", icon: ScanFace },
] as const;

// Private page: keep it out of search results
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Signed-out visitors are sent to sign-in by the proxy
// (see PROTECTED_ROUTES in lib/auth-routes.ts)
export default async function Page() {
  const locale = await getLocale();

  // Nothing to do once the ID is verified
  if (isIdVerified(await getCurrentUser())) {
    return redirect({ href: PROFILE_PATH, locale });
  }

  // Verified in the country of the URL
  const countryCode = (await getCountryCode()).toUpperCase();
  const [t, format, status, idTypes] = await Promise.all([
    getTranslations("Verify"),
    getFormatter(),
    getKycStatus(),
    getIdTypes(countryCode),
  ]);
  const heading = headingFont(locale);

  // Approved, but /v1/me's kyc_status hasn't caught up yet
  if (status?.status === "approved") {
    return redirect({ href: PROFILE_PATH, locale });
  }

  const phase = status ? verifyPhase(status) : "start";

  // The IDs the provider takes here (e.g. Emirates ID; National ID or
  // Iqama in SA); none = not offered in this country yet
  const usableIdTypes = idTypes.filter(
    (type) => type.enabled && type.available,
  );
  const idName = usableIdTypes.length
    ? format.list(
        usableIdTypes.map((type) => type.name),
        { type: "disjunction" },
      )
    : t("nationalId");

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 max-w-2xl px-4 py-10 sm:px-6 md:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A24D]">
          {t("eyebrow")}
        </p>
        <h1
          className={cn(
            heading,
            "mt-3 text-balance text-4xl font-bold leading-tight text-[#1A1A14] md:text-5xl",
          )}
        >
          {t("title")}
        </h1>
        <p className="mt-4 text-pretty text-base leading-relaxed text-[#4A4840]">
          {t("description")}
        </p>

        <section className="mt-8 rounded-2xl border border-[#e8e2d6] bg-white p-5 sm:p-8">
          <ol className="space-y-5">
            {STEPS.map(({ key, icon: Icon }) => (
              <li key={key} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e8f2ec] text-[#1B6B4A]">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h2
                    className={cn(heading, "text-lg font-bold text-[#1A1A14]")}
                  >
                    {t(`steps.${key}.title`)}
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#4A4840]">
                    {t(`steps.${key}.body`, { idName })}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-6 text-xs leading-relaxed text-[#8A8678]">
            {t("privacy")}
          </p>

          {/* The API's own wording ("Under review", "Rejected"...) and
              what it means for the user. Not for "pending" (a session was
              started, no ID yet) or never started: the steps say it all */}
          {status?.status_label && status.status !== "pending" && (
            <div
              role="status"
              className={cn(
                "mt-6 rounded-xl border px-4 py-3 text-sm",
                status.status === "rejected"
                  ? "border-[#f0c9c4] bg-[#fdf1ef] text-[#8C1D18]"
                  : "border-[#e8e2d6] bg-[#f7f4ee] text-[#4A4840]",
              )}
            >
              <p className="font-semibold text-[#1A1A14]">
                {status.status_label}
              </p>
              {status.reason && <p className="mt-1">{status.reason}</p>}
              {phase !== "start" && (
                <p className="mt-1">{t(`phases.${phase}`)}</p>
              )}
              {status.request?.note && (
                <p className="mt-2 rounded-lg bg-white px-3 py-2 text-[#4A4840]">
                  {status.request.note}
                </p>
              )}
              {phase === "document" && status.request?.document_label && (
                <p className="mt-2 font-semibold text-[#1A1A14]">
                  {status.request.document_label}
                </p>
              )}
              {phase === "videoCall" &&
                Boolean(status.request?.proposed_times?.length) && (
                  <ul className="mt-2 list-inside list-disc">
                    {status.request?.proposed_times?.map((time) => (
                      <li key={time}>
                        {format.dateTime(new Date(time), {
                          dateStyle: "full",
                          timeStyle: "short",
                        })}
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          )}

          {phase === "start" &&
            (usableIdTypes.length ? (
              <VerifyHandoff
                country={countryCode}
                idTypes={usableIdTypes}
                attemptsLeft={status?.attempts_left ?? 0}
                retryAt={status?.retry_at ?? null}
                retry={RETRY_STATUSES.has(status?.status ?? "")}
              />
            ) : (
              <p className="mt-6 rounded-xl border border-[#ecdcae] bg-[#fbf5e6] p-5 text-center text-sm text-[#4A4840]">
                {t("unavailable")}
              </p>
            ))}

          {phase === "document" && <VerifyDocumentUpload />}

          {/* In our team's hands: update as soon as they decide */}
          {phase !== "start" && <KycStatusWatcher />}
        </section>
      </div>
    </div>
  );
}
