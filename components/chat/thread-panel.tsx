"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import ReportDialog from "@/components/report/report-dialog";
import type { ChatMessagePage, ChatMode } from "@/types/chat";
import type { ListingOffer } from "@/types/listing-offer";

import Composer from "./composer";
import LockedNotice from "./locked-notice";
import MessageList from "./message-list";
import OfferCardActions from "./offer-card-actions";
import ThreadHeader from "./thread-header";
import ThreadNotices from "./thread-notices";
import { useThreadMessages } from "./use-thread-messages";

// The open thread. Render it with key={thread id}: a new thread starts fresh
export default function ThreadPanel({
  mode,
  base,
  canSend,
  initial,
  offer,
  banner,
}: {
  mode: ChatMode;
  // The list's path: where "back" goes
  base: string;
  // false for a viewer of the store
  canSend: boolean;
  initial: ChatMessagePage;
  // The thread's offer and its deal banner, when it has them
  offer: ListingOffer | null;
  banner: ReactNode;
}) {
  const t = useTranslations("Chat");
  const { thread, messages, hasMore, loadingOlder, loadOlder, add, sync } = useThreadMessages({ mode, initial });
  const [reporting, setReporting] = useState<number | null>(null);

  // A store's name is the store's; a person with none is the buyer or the seller
  const name = thread.with.name ?? t(mode === "store" ? "customer" : "seller");
  // A viewer can't unblock either, so their reason comes first
  const locked = !canSend ? "viewerOnly" : thread.blocked ? (thread.blocked_by_me ? "blockedByMe" : "blockedYou") : null;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden">
      <ThreadHeader thread={thread} mode={mode} name={name} base={base} canAct={canSend} onChanged={() => void sync()} />
      {banner}
      <ThreadNotices thread={thread} />
      <MessageList
        offerId={offer?.id}
        offerActions={offer && <OfferCardActions offer={offer} mode={mode} canSend={canSend} />}
        messages={messages}
        hasMore={hasMore}
        loadingOlder={loadingOlder}
        onLoadOlder={loadOlder}
        onReport={setReporting}
      />
      {locked ? (
        <LockedNotice reason={locked} userId={thread.with.user_id} mode={mode} onChanged={() => void sync()} />
      ) : (
        <Composer threadId={thread.id} mode={mode} name={name} onSent={add} />
      )}
      {reporting !== null && (
        <ReportDialog targetType="message" targetId={reporting} open onClose={() => setReporting(null)} />
      )}
    </section>
  );
}
