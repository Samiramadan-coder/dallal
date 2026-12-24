import type { NotificationLink } from "@/types/notifications";

export const NOTIFICATIONS_PATH = "/account/notifications";

// Fired on window when a push arrives, so the bell re-reads its count
export const NOTIFICATIONS_ARRIVED_EVENT = "notifications:arrived";

// Fired on window when a push about a chat message arrives, so the open
// thread fetches what's new instead of waiting for its next poll
export const CHAT_ARRIVED_EVENT = "chat:arrived";

// Whether a push's open-url (/account/notifications/open?screen=…) is a chat
export function isChatPush(url: string): boolean {
  const screen = new URLSearchParams(url.split("?")[1] ?? "").get("screen");
  return screen === "chat" || screen === "messages";
}

// dallal://<screen>/<id> (the app's deep link) → the website's page, without
// locale or country (Link and the proxy add them). Apidog shows chat and
// listing; the others are the pages that match their category, and an
// unknown screen opens the notifications list
export function notificationHref(
  link: Pick<NotificationLink, "screen" | "id" | "store_id" | "sell_request_id"> | null,
  type?: string | null,
  // Whether the user has a store (me.stores not empty)
  hasStore = false,
): string {
  if (!link) return NOTIFICATIONS_PATH;
  const id = digits(link.id);
  const sellRequest = digits(link.sell_request_id);

  // Got as a member of a store: the store's side of it
  if (digits(link.store_id)) {
    switch (link.screen) {
      case "chat":
      case "messages":
        return id ? `/dashboard/messages?thread=${id}` : "/dashboard/messages";
      case "deal":
      case "deal_review":
      case "offer":
      case "offers":
        return sellRequest ? `/dashboard/sell-requests/${sellRequest}` : "/dashboard/offers";
      case "sell_request":
      case "store_sell_request":
        return id ? `/dashboard/sell-requests/${id}` : "/dashboard/sell-requests";
    }
  }

  // The same types reach both sides (the seller gets sell_request.new_offer …
  // purchased, the store gets offer_accepted; offer.countered goes to the
  // buyer or the store), so only offer_accepted is always the store's, and
  // offers open the dashboard only for a user who has a store. Everything
  // else follows its screen
  if (type === "sell_request.offer_accepted") return "/dashboard/sell-requests";
  if (type === "offer.received" || type === "offer.countered") {
    return hasStore ? "/dashboard/offers" : "/account/offers";
  }
  // The outcome of a report the user sent (report.outcome)
  if (type?.startsWith("report.")) return "/account/reports";

  switch (link.screen) {
    case "listing":
      return id ? `/listing/${id}` : "/account/listings";
    case "chat":
    case "messages":
      return id ? `/account/messages?thread=${id}` : "/account/messages";
    case "offer":
    case "offers":
    case "deal":
    // Rating a finished deal: its panel holds the review form
    case "deal_review":
      return sellRequest ? `/account/sell-requests/${sellRequest}` : "/account/offers";
    // A new sell request for the store to answer
    case "store_sell_request":
      return id ? `/dashboard/sell-requests/${id}` : "/dashboard/sell-requests";
    case "sell_request":
      return id ? `/account/sell-requests/${id}` : "/account/sell-requests";
    case "alert":
      return id ? `/account/alerts/${id}` : "/account/alerts";
    case "saved":
      return "/account/saved";
    case "verification":
    case "profile":
    case "account":
      return "/account/profile";
    case "ticket":
    case "support":
    case "support_ticket":
      return id ? `/account/support/${id}` : "/support";
    default:
      return NOTIFICATIONS_PATH;
  }
}

// An id the link carries, as digits, or null
function digits(value: unknown): string | null {
  return value != null && /^\d+$/.test(String(value)) ? String(value) : null;
}
