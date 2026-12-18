import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import TicketStatusTabs from "@/components/account/support/status-tabs";
import Pagination from "@/components/reusable/pagination";
import TicketList from "@/components/support/ticket-list";
import { Link } from "@/i18n/navigation";
import { getMyTickets } from "@/lib/api/support";
import { SUPPORT_STATUSES } from "@/types/support";

type Props = { searchParams: Promise<{ page?: string; status?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.support");
  return { title: t("title") };
}

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  const page = Number(params.page);
  const status = SUPPORT_STATUSES.find((item) => item === params.status);
  const [t, tPage, tickets] = await Promise.all([
    getTranslations("Support"),
    getTranslations("Account.pages.support"),
    getMyTickets({ status, page: Number.isInteger(page) && page > 1 ? page : undefined }),
  ]);

  return (
    <div>
      <AccountPageHeader title={tPage("title")} description={tPage("description")} />
      <TicketStatusTabs current={status} />

      {!tickets ? (
        <AccountLoadError message={t("tickets.loadError")} />
      ) : tickets.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center">
          <p className="mb-4 text-sm text-muted-foreground">
            {t(status ? "tickets.emptyStatus" : "tickets.empty")}
          </p>
          <Link href="/support#contact" className="text-sm font-bold text-[#1B6B4A] hover:underline">
            {t("ticket.newTicket")}
          </Link>
        </div>
      ) : (
        <>
          <TicketList tickets={tickets.data} />
          <Pagination page={tickets.meta.current_page} lastPage={tickets.meta.last_page} />
        </>
      )}
    </div>
  );
}
