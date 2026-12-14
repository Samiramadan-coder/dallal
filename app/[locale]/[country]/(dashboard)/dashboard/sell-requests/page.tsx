import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import InboxRow from "@/components/dashboard/sell-requests/inbox-row";
import Pagination from "@/components/reusable/pagination";
import { getStoreInbox } from "@/lib/api/store-sell-requests";
import { requireStore } from "@/lib/store-session";

type Props = { searchParams: Promise<{ page?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.sellRequests");
  return { title: t("title") };
}

// /dashboard/sell-requests: what people want to sell, as sent to the store
export default async function Page({ searchParams }: Props) {
  const [{ store }, params] = await Promise.all([requireStore(), searchParams]);
  const page = Number(params.page);
  const [tp, t, inbox] = await Promise.all([
    getTranslations("Dashboard.pages.sellRequests"),
    getTranslations("Dashboard.sellRequests"),
    getStoreInbox(store.id, Number.isInteger(page) && page > 1 ? page : undefined),
  ]);

  return (
    <div>
      <AccountPageHeader eyebrow={store.name} title={tp("title")} description={tp("description")} />

      {!inbox ? (
        <AccountLoadError message={t("loadError")} />
      ) : inbox.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
          {t("empty")}
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {inbox.data.map((request) => (
              <InboxRow key={request.id} request={request} />
            ))}
          </ul>
          {inbox.meta && <Pagination page={inbox.meta.current_page} lastPage={inbox.meta.last_page} />}
        </>
      )}
    </div>
  );
}
