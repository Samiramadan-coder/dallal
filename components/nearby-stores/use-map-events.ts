"use client";

import { useCallback, useEffect, useRef } from "react";
import type { MapEvent } from "@/types/map";

const DELAY = 2000;
const LIMIT = 200;

// Merchant analytics: batches what the map showed and what was tapped. Each
// branch counts as one impression per visit
export function useMapEvents() {
  const queue = useRef<MapEvent[]>([]);
  const seen = useRef(new Set<number>());
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    while (queue.current.length > 0) {
      const events = queue.current.splice(0, LIMIT);
      fetch("/api/map/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
        // Still sent when the page is closing
        keepalive: true,
      }).catch(() => {});
    }
  }, []);

  const track = useCallback(
    (type: MapEvent["type"], ids: number[]) => {
      for (const id of ids) {
        if (type === "impression") {
          if (seen.current.has(id)) continue;
          seen.current.add(id);
        }
        queue.current.push({ type, branch_id: id });
      }
      window.clearTimeout(timer.current);
      // Taps go at once: they often leave the page
      if (type !== "impression") flush();
      else timer.current = window.setTimeout(flush, DELAY);
    },
    [flush],
  );

  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  return track;
}
