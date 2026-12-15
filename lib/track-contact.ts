// Browser side of the store's contact analytics: one tap on call, WhatsApp
// or directions. Fire and forget; keepalive lets it leave with the page
import type { ContactEvent, ContactEventType, ContactSource } from "@/types/analytics";

export function trackContact(type: ContactEventType, source: ContactSource) {
  const events: ContactEvent[] = [{ type, ...source } as ContactEvent];
  fetch("/api/analytics/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ events }),
    keepalive: true,
  }).catch(() => {});
}
