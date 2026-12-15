import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import InboxFilters from "@/components/dashboard/sell-requests/inbox-filters";
import { inboxCategories, inboxQuery, isFiltered, type InboxParams } from "@/components/dashboard/sell-requests/inbox-query";
import InboxRow from "@/components/dashboard/sell-requests/inbox-row";
import OfferQuota from "@/components/dashboard/sell-requests/offer-quota";
import Reveal from "@/components/motion/reveal";
import { Stagger } from "@/components/motion/stagger";
import Pagination from "@/components/reusable/pagination";
import { Link } from "@/i18n/navigation";
import { getMySubscription } from "@/lib/api/billing";
import { getCatalog } from "@/lib/api/catalog";
import { getMyStoreSettings } from "@/lib/api/my-store";
import { getStoreInbox } from "@/lib/api/store-sell-requests";
import { requireStore } from "@/lib/store-session";
import { hasRole, STORE_EDITORS } from "@/types/my-store";

type Props = { searchParams: Promise<InboxParams> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.sellRequests");
  return { title: t("title") };
}

// /dashboard/sell-requests: what people want to sell, as sent to the store
export default async function Page({ searchParams }: Props) {
  const [{ store }, params] = await Promise.all([requireStore(), searchParams]);
  const query = inboxQuery(params);
  const filtered = isFiltered(query);
  const [tp, t, inbox, subscription, catalog] = await Promise.all([
    getTranslations("Dashboard.pages.sellRequests"),
    getTranslations("Dashboard.sellRequests"),
    getStoreInbox(store.id, query),
    getMySubscription(store.id),
    getCatalog(),
  ]);
  // Requests reach only stores that buy gold: say why the inbox stays empty
  const buysGold =
    inbox?.data.length === 0 && !filtered ? (await getMyStoreSettings(store.id))?.buys_gold : undefined;
  const canEdit = hasRole(store.role, STORE_EDITORS);
  const limits = subscription?.limits;

  return (
    <div>
      <Reveal onMount>
        <AccountPageHeader eyebrow={store.name} title={tp("title")} description={tp("description")} />
        {limits && <OfferQuota limit={limits.offers_per_month} used={inbox?.offers_used} />}
      </Reveal>
      <Reveal onMount delay={0.05}>
        <InboxFilters categories={inboxCategories(catalog)} />
      </Reveal>

      {!inbox ? (
        <AccountLoadError message={t("loadError")} />
      ) : inbox.data.length === 0 ? (
        <Reveal
          onMount
          delay={0.08}
          className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground"
        >
          {filtered ? (
            t("emptyFiltered")
          ) : buysGold === false ? (
            <>
              <p>{t(canEdit ? "notBuying" : "notBuyingViewer")}</p>
              {canEdit && (
                <Link href="/dashboard/store" className="mt-2 inline-block font-bold text-[#1B6B4A] hover:underline">
                  {t("turnOnBuying")}
                </Link>
              )}
            </>
          ) : (
            t("empty")
          )}
        </Reveal>
      ) : (
        <>
          <Stagger className="flex flex-col gap-3">
            {inbox.data.map((request) => (
              <InboxRow key={request.id} request={request} headStart={limits?.sell_request_head_start_minutes} />
            ))}
          </Stagger>
          {inbox.meta && <Pagination page={inbox.meta.current_page} lastPage={inbox.meta.last_page} />}
        </>
      )}
    </div>
  );
}
