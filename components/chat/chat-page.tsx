import { getTranslations } from "next-intl/server";

import AccountPageHeader from "@/components/account/page-header";
import Reveal from "@/components/motion/reveal";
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
  const [params, t] = await Promise.all([
    searchParams,
    getTranslations(mode === "store" ? "Dashboard.pages.messages" : "Account.pages.messages"),
  ]);

  return (
    <div>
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
