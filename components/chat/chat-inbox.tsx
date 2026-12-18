import { MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import Pagination from "@/components/reusable/pagination";
import { Link } from "@/i18n/navigation";
import { getChatMessages, getChats } from "@/lib/api/chats";
import { getThreadDeal, type ThreadDeal } from "@/lib/api/thread-deal";
import { cn } from "@/lib/utils";
import type { ChatMode } from "@/types/chat";

import DealBanner from "./deal-banner";
import ListFilters, { type ChatFilter } from "./list-filters";
import ThreadPanel from "./thread-panel";
import ThreadRow from "./thread-row";

const PATHS: Record<ChatMode, string> = {
  personal: "/account/messages",
  store: "/dashboard/messages",
};

const NO_DEAL: ThreadDeal = { offer: null, deal: null };

// One card: the conversations on one side, the open one on the other. On
// phones they are two screens: the list, then the thread (?thread=id), with
// a way back
export default async function ChatInbox({
  mode,
  threadId,
  page,
  q,
  filter,
  canSend,
}: {
  mode: ChatMode;
  threadId: number | null;
  page: number | undefined;
  q: string;
  filter: ChatFilter;
  // false for a viewer of the store
  canSend: boolean;
}) {
  const base = PATHS[mode];
  const [t, chats, opened] = await Promise.all([
    getTranslations("Chat"),
    getChats(mode, { page, q, filter: filter === "all" ? undefined : filter }),
    threadId ? getChatMessages(mode, threadId) : null,
  ]);

  // The thread's offer and deal: the moves on the card and the banner
  const { offer, deal } = opened
    ? await getThreadDeal(mode, opened.thread, opened.data, opened.has_more)
    : NO_DEAL;

  if (!chats) return <AccountLoadError message={t("loadError")} />;
  const filtered = Boolean(q) || filter !== "all";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#efe8db] bg-[#fdfbf7] lg:grid lg:h-[calc(100dvh-16rem)] lg:min-h-130 lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside
        className={cn(
          "min-h-0 flex-col border-[#efe8db] lg:border-e",
          threadId ? "hidden lg:flex" : "flex",
        )}
      >
        <ListFilters base={base} filter={filter} q={q} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {chats.data.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="mb-4 text-sm text-muted-foreground">
                {filtered
                  ? t("noMatch")
                  : t(mode === "store" ? "emptyStore" : "empty")}
              </p>
              {mode === "personal" && !filtered && (
                <Link
                  href="/browse"
                  className="text-sm font-bold text-[#1B6B4A] hover:underline"
                >
                  {t("browse")}
                </Link>
              )}
            </div>
          ) : (
            <>
              <ul>
                {chats.data.map((thread) => (
                  <ThreadRow
                    key={thread.id}
                    thread={thread}
                    mode={mode}
                    base={base}
                    active={thread.id === threadId}
                  />
                ))}
              </ul>
              <div className="px-4 pb-4">
                <Pagination
                  page={chats.meta.current_page}
                  lastPage={chats.meta.last_page}
                />
              </div>
            </>
          )}
        </div>
      </aside>

      <div
        className={cn(
          "min-w-0",
          threadId
            ? "block h-[75dvh] min-h-105 lg:h-full lg:min-h-0"
            : "hidden lg:block",
        )}
      >
        {!threadId ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-sm text-[#4A4840]">
            <MessageCircle
              className="size-10 text-[#b9d8c9]"
              strokeWidth={1.5}
              aria-hidden
            />
            {t("pick")}
          </div>
        ) : !opened ? (
          // Not the user's, or couldn't be loaded
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6">
            <AccountLoadError message={t("threadError")} />
            <Link
              href={base}
              className="text-sm font-bold text-[#1B6B4A] hover:underline lg:hidden"
            >
              {t("back")}
            </Link>
          </div>
        ) : (
          <ThreadPanel
            key={opened.thread.id}
            mode={mode}
            base={base}
            canSend={canSend}
            initial={opened}
            offer={offer}
            banner={
              deal && <DealBanner deal={deal} mode={mode} canSend={canSend} />
            }
          />
        )}
      </div>
    </div>
  );
}
