import { FileText } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { STORE_HOME } from "@/constants/account-menu";
import { Link } from "@/i18n/navigation";
import { OPEN_APPLICATION_STATUSES, type StoreApplication } from "@/types/store";
import ApplicationDocumentUpload from "./application-document-upload";
import ApplicationTimeline from "./application-timeline";

// The latest application in this country: what our team is doing with it
// and what the user can do (send a requested document, open the store)
export default async function ApplicationStatus({
  application,
}: {
  application: StoreApplication;
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("StoreOpen"),
    getFormatter(),
    getLocale(),
  ]);
  const { status, request } = application;
  const rejected = status === "rejected";
  const approved = status === "approved";
  const wantsDocument = status === "needs_info" && request?.type === "document";
  const wantsCall = status === "needs_info" && request?.type === "video_call";

  const explanation = approved
    ? t("status.approved")
    : rejected
      ? t("status.rejected")
      : wantsDocument
        ? t("status.document")
        : wantsCall
          ? t("status.videoCall")
          : t("status.review");

  return (
    <section className="rounded-2xl border border-[#efe8db] bg-white p-5 sm:p-8">
      <h1
        className={cn(
          headingFont(locale),
          "text-balance text-3xl font-bold text-[#1A1A14] md:text-4xl",
        )}
      >
        {t("status.title")}
      </h1>
      <p className="mt-2 text-sm text-[#4A4840]">
        <span dir="auto" className="font-semibold text-[#1A1A14]">
          {application.name}
        </span>
        {" · "}
        {t("status.sentOn", {
          date: format.dateTime(new Date(application.created_at), {
            dateStyle: "long",
          }),
        })}
      </p>

      {/* The API's own wording ("Under review", "Rejected"...) */}
      <div
        role="status"
        className={cn(
          "mt-6 rounded-xl border px-4 py-3 text-sm",
          rejected
            ? "border-[#f0c9c4] bg-[#fdf1ef] text-[#8C1D18]"
            : approved
              ? "border-[#cfe3d8] bg-[#eef5f1] text-[#0F4A31]"
              : "border-[#e8e2d6] bg-[#f7f4ee] text-[#4A4840]",
        )}
      >
        <p className="font-semibold text-[#1A1A14]">{application.status_label}</p>
        {application.reason && <p className="mt-1">{application.reason}</p>}
        <p className="mt-1">{explanation}</p>
        {request?.note && (
          <p className="mt-2 rounded-lg bg-white px-3 py-2 text-[#4A4840]">
            {request.note}
          </p>
        )}
        {wantsDocument && request?.document_label && (
          <p className="mt-2 font-semibold text-[#1A1A14]">
            {request.document_label}
          </p>
        )}
        {wantsCall && Boolean(request?.proposed_times?.length) && (
          <ul className="mt-2 list-inside list-disc">
            {request?.proposed_times?.map((time) => (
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

      {wantsDocument && <ApplicationDocumentUpload applicationId={application.id} />}

      {approved && (
        <Link
          href={STORE_HOME}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C]"
        >
          {t("status.goToStore")}
        </Link>
      )}

      {Boolean(application.history?.length) && (
        <ApplicationTimeline
          history={application.history ?? []}
          // Still with our team: the decision is the step to come
          pending={OPEN_APPLICATION_STATUSES.includes(status)}
        />
      )}

      {!application.documents_hidden && application.documents.length > 0 && (
        <div className="mt-6">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A8678]">
            {t("status.documents")}
          </h2>
          <ul className="mt-2 divide-y divide-[#efe8db] rounded-xl border border-[#e8e2d6]">
            {application.documents.map((document) => (
              <li
                key={document.index}
                className="flex items-center gap-3 px-4 py-2.5 text-sm"
              >
                <FileText className="size-4 shrink-0 text-[#1B6B4A]" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-[#1A1A14]">
                  {document.name}
                </span>
                <span className="shrink-0 text-xs text-[#8A8678]">
                  {document.type_label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
