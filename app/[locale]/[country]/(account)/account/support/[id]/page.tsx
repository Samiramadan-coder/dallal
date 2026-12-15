import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import CloseTicketButton from "@/components/account/support/close-ticket-button";
import MessageThread from "@/components/account/support/message-thread";
import ReplyForm from "@/components/account/support/reply-form";
import TicketHeader from "@/components/account/support/ticket-header";
import { Link } from "@/i18n/navigation";
import { getTicket } from "@/lib/api/support";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.support");
  return { title: t("title") };
}

export default async function Page({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [t, ticket] = await Promise.all([getTranslations("Support"), getTicket(id)]);
  if (ticket === null) notFound();
  if (!ticket) return <AccountLoadError message={t("tickets.loadError")} />;

  const closed = ticket.status === "closed";

  return (
    <div className="max-w-3xl">
      <TicketHeader ticket={ticket} />
      <MessageThread messages={ticket.messages ?? []} />

      <div className="mt-6">
        {closed ? (
          <p className="rounded-xl bg-[#f7f4ee] px-4 py-3 text-sm text-[#4A4840]">
            {t("ticket.closedNote")}{" "}
            <Link href="/support#contact" className="font-bold text-[#1B6B4A] hover:underline">
              {t("ticket.newTicket")}
            </Link>
          </p>
        ) : (
          <>
            <ReplyForm ticketId={ticket.id} />
            <div className="mt-4 flex justify-end">
              <CloseTicketButton ticketId={ticket.id} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
