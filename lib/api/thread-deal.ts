import "server-only";

import { unstable_rethrow } from "next/navigation";

import { readHeaders, type ListingMode } from "@/lib/listing-mode";
import type { ChatMessage, ChatThread } from "@/types/chat";
import type { ListingDeal } from "@/types/deal";
import type { ListingOffer, ListingOfferList } from "@/types/listing-offer";

import { api } from "./client";
import { getListingDeals } from "./deals";

export type ThreadDeal = { offer: ListingOffer | null; deal: ListingDeal | null };

const NONE: ThreadDeal = { offer: null, deal: null };

// Newest first, so the thread's offer sits on the first pages
const MAX_PAGES = 5;

// The offer behind a listing thread, and its deal once accepted. The chat API
// doesn't send them yet, so it reads /v1/my/offers until it finds the offer
// of this thread (and then /v1/my/deals). Skipped when the loaded messages
// show no offer. Per user, never cached. Failing only hides the deal parts
export async function getThreadDeal(
  mode: ListingMode,
  thread: ChatThread,
  messages: ChatMessage[],
  hasMore: boolean,
): Promise<ThreadDeal> {
  if (thread.subject.type !== "listing") return NONE;
  if (!hasMore && !messages.some((message) => message.type === "offer" || message.offer)) return NONE;

  let offer: ListingOffer | null = null;
  try {
    const headers = await readHeaders(mode);
    const side = mode === "personal" ? "sent" : "received";
    for (let page = 1; page <= MAX_PAGES && !offer; page++) {
      const res = await api.get<{ data: ListingOfferList }>("/v1/my/offers", { headers, query: { side, page } });
      offer = res.data.data.find((item) => item.chat_thread_id === thread.id) ?? null;
      if (page >= res.data.meta.last_page) break;
    }
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[chats] failed to load the thread's offer", error);
    return NONE;
  }

  if (!offer?.deal_id) return { offer, deal: null };
  const deals = await getListingDeals(mode, [offer.deal_id], offer.you_are);
  return { offer, deal: deals.get(offer.deal_id) ?? null };
}
