// Map analytics from the browser. A route (not a Server Action) so a batch can
// still be sent while the page is closing, and never holds up the store card

import { MAP_EVENTS_LIMIT, sendMapEvents } from "@/lib/api/map";
import { mapEventTypes, type MapEvent } from "@/types/map";

function isEvent(value: unknown): value is MapEvent {
  const event = value as Partial<MapEvent> | null;
  return (
    !!event &&
    mapEventTypes.includes(event.type!) &&
    Number.isInteger(event.branch_id) &&
    event.branch_id! > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const events: MapEvent[] = (Array.isArray(body?.events) ? body.events : [])
      .filter(isEvent)
      .slice(0, MAP_EVENTS_LIMIT)
      .map(({ type, branch_id }: MapEvent) => ({ type, branch_id }));
    if (events.length > 0) await sendMapEvents(events);
  } catch (error) {
    // Analytics must never break the page
    console.error("[map] failed to record the events", error);
  }
  return new Response(null, { status: 204 });
}
