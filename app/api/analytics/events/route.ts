// Contact taps (call, WhatsApp, directions) from the browser. A route (not a
// Server Action) so it is still sent while the page is leaving for the
// dialer, WhatsApp or maps

import { sendContactEvents } from "@/lib/api/analytics";
import { CONTACT_EVENT_TYPES, type ContactEvent } from "@/types/analytics";

// The API takes 60 a minute: a page never needs more than a few at once
const LIMIT = 20;
const SOURCES = ["listing_id", "store_id", "branch_id"] as const;

function toEvent(value: unknown): ContactEvent | null {
  const event = value as Record<string, unknown> | null;
  if (!event || !CONTACT_EVENT_TYPES.includes(event.type as ContactEvent["type"])) return null;
  const source = SOURCES.find((key) => Number.isInteger(event[key]) && (event[key] as number) > 0);
  if (!source) return null;
  return { type: event.type, [source]: event[source] } as ContactEvent;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const events = (Array.isArray(body?.events) ? body.events : [])
      .map(toEvent)
      .filter((event: ContactEvent | null): event is ContactEvent => event !== null)
      .slice(0, LIMIT);
    if (events.length > 0) await sendContactEvents(events);
  } catch (error) {
    // Analytics must never break the page
    console.error("[analytics] failed to record the events", error);
  }
  return new Response(null, { status: 204 });
}
