import type { NotificationLink } from "@/types/notifications";

export const NOTIFICATIONS_PATH = "/account/notifications";

// Fired on window when a push arrives, so the bell re-reads its count
export const NOTIFICATIONS_ARRIVED_EVENT = "notifications:arrived";

// dallal://<screen>/<id> (the app's deep link) → the website's page, without
// locale or country (Link and the proxy add them). Apidog shows chat and
// listing; the others are the pages that match their category, and an
// unknown screen opens the notifications list
export function notificationHref(link: Pick<NotificationLink, "screen" | "id"> | null): string {
  if (!link) return NOTIFICATIONS_PATH;
  const id = link.id != null && /^\d+$/.test(String(link.id)) ? String(link.id) : null;

  switch (link.screen) {
    case "listing":
      return id ? `/listing/${id}` : "/account/listings";
    case "chat":
    case "messages":
      return "/account/messages";
    case "offer":
    case "offers":
    case "deal":
      return "/account/offers";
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
      return id ? `/account/support/${id}` : "/support";
    default:
      return NOTIFICATIONS_PATH;
  }
}
