import { ChevronLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountPageHeader from "@/components/account/page-header";
import Reveal from "@/components/motion/reveal";
import { Link } from "@/i18n/navigation";
import type { ChatMode } from "@/types/chat";

import ChatInbox from "./chat-inbox";
import { CHAT_FILTERS } from "./list-filters";

export type ChatSearchParams = Promise<{ thread?: string; page?: string; q?: string; filter?: string }>;

function positive(value: string | undefined): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

// /account/messages and /dashboard/messages: the same screen, for the user
// or for the store the dashboard manages
export default async function ChatPage({
  mode,
  searchParams,
  canSend = true,
}: {
  mode: ChatMode;
  searchParams: ChatSearchParams;
  canSend?: boolean;
}) {
  const [params, t, tc] = await Promise.all([
    searchParams,
    getTranslations(mode === "store" ? "Dashboard.pages.messages" : "Account.pages.messages"),
    getTranslations("Chat"),
  ]);

  return (
    <div>
      {/* No sidebar on this page: the way back to the rest of the account */}
      <Link
        href={mode === "store" ? "/dashboard" : "/account"}
        className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-[#1B6B4A] hover:underline"
      >
        <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        {tc(mode === "store" ? "backToDashboard" : "backToAccount")}
      </Link>
      <Reveal onMount>
        <AccountPageHeader title={t("title")} description={t("description")} />
      </Reveal>
      <ChatInbox
        mode={mode}
        threadId={positive(params.thread)}
        page={positive(params.page) ?? undefined}
        q={params.q?.trim().slice(0, 100) ?? ""}
        filter={CHAT_FILTERS.find((item) => item === params.filter) ?? "all"}
        canSend={canSend}
      />
    </div>
  );
}
