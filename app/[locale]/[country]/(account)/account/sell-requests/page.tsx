import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import AccountPageHeader from "@/components/account/page-header";
import RequestRow from "@/components/account/sell-requests/request-row";
import GatedLink from "@/components/auth/gated-link";
import Reveal from "@/components/motion/reveal";
import { Stagger } from "@/components/motion/stagger";
import Pagination from "@/components/reusable/pagination";
import { getMySellRequests } from "@/lib/api/sell-requests";

type Props = { searchParams: Promise<{ page?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.sellRequests");
  return { title: t("title") };
}

export default async function Page({ searchParams }: Props) {
  const page = Number((await searchParams).page);
  const [t, requests] = await Promise.all([
    getTranslations("Account.sellRequests"),
    getMySellRequests(Number.isInteger(page) && page > 1 ? page : undefined),
  ]);

  const newRequest = (
    <GatedLink
      href="/sell/new"
      className="group inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C9A24D] px-4 py-2.5 text-sm font-bold text-[#1A1A14] transition-colors duration-200 hover:bg-[#d8b768]"
    >
      <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" aria-hidden />
      {t("new")}
    </GatedLink>
  );

  return (
    <div>
      <Reveal onMount className="flex flex-wrap items-start justify-between gap-3">
        <AccountPageHeader title={t("title")} description={t("description")} />
        {newRequest}
      </Reveal>

      {!requests ? (
        <AccountLoadError message={t("loadError")} />
      ) : requests.data.length === 0 ? (
        <Reveal
          onMount
          delay={0.08}
          className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center"
        >
          <p className="mb-4 text-sm text-muted-foreground">{t("empty")}</p>
          {newRequest}
        </Reveal>
      ) : (
        <>
          <Reveal onMount delay={0.05}>
            <p className="-mt-3 mb-4 text-xs text-muted-foreground">
              {t("usage", { active: requests.active, max: requests.max_active })}
            </p>
          </Reveal>
          <Stagger className="flex flex-col gap-3">
            {requests.data.map((request) => (
              <RequestRow key={request.id} request={request} />
            ))}
          </Stagger>
          {requests.meta && <Pagination page={requests.meta.current_page} lastPage={requests.meta.last_page} />}
        </>
      )}
    </div>
  );
}
