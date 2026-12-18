"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { POLL_MS, UPLOAD_PARAM, WORKING } from "@/lib/bulk-upload";
import { refreshBulkUpload } from "@/lib/listing-bulk-actions";
import type { BulkUpload as Upload } from "@/types/listing";

// Waits between checks grow after failures, up to this
const MAX_WAIT_MS = 15_000;
// Past this, still working: say so and offer to check now
const SLOW_MS = 2 * 60_000;

const storageKey = (storeId: number) => `bulk-upload:${storeId}`;

// Keeps ?upload={id} in the address without asking the server for the page
// again, and the id in this browser, so coming back (reload, or the page
// opened from the menu) shows the same upload
function rememberUpload(storeId: number, id: number | null) {
  const url = new URL(window.location.href);
  if (id === null) url.searchParams.delete(UPLOAD_PARAM);
  else url.searchParams.set(UPLOAD_PARAM, String(id));
  window.history.replaceState(window.history.state, "", url);
  try {
    if (id === null) localStorage.removeItem(storageKey(storeId));
    else localStorage.setItem(storageKey(storeId), String(id));
  } catch {
    // Storage blocked: the URL still keeps it
  }
}

function storedUpload(storeId: number): number | null {
  try {
    const id = Number(localStorage.getItem(storageKey(storeId)));
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

// The upload on screen: restored when the URL doesn't name one, and asked
// for again while the API works on it. A failed or empty answer (a slow
// queue, a network hiccup) never stops the checks: they slow down instead
export function useUploadPoll(storeId: number, initial: Upload | null) {
  const [upload, setUpload] = useState<Upload | null>(initial);
  const [restoring, setRestoring] = useState(!initial);
  const [tick, setTick] = useState(0);
  // The upload found slow by the last check
  const [slowId, setSlowId] = useState<number | null>(null);
  const failures = useRef(0);
  const since = useRef(0);

  const id = upload?.id;
  const working = upload ? WORKING.has(upload.status) : false;

  // No upload in the URL: the last one started in this browser, if any
  useEffect(() => {
    if (initial) {
      rememberUpload(storeId, initial.id);
      return;
    }
    const stored = storedUpload(storeId);
    let stale = false;
    Promise.resolve(stored ? refreshBulkUpload(stored) : null)
      .then((result) => {
        if (stale || !result) return;
        if (result.ok && result.data) {
          setUpload(result.data);
          rememberUpload(storeId, result.data.id);
        } else if (result.ok) {
          rememberUpload(storeId, null);
        }
      })
      .catch(() => {})
      .finally(() => !stale && setRestoring(false));
    return () => {
      stale = true;
    };
  }, [storeId, initial]);

  const check = useCallback(async () => {
    if (!id) return;
    try {
      const result = await refreshBulkUpload(id);
      if (result.ok && result.data) {
        failures.current = 0;
        setUpload(result.data);
      } else {
        failures.current += 1;
      }
    } catch {
      failures.current += 1;
    }
    setSlowId(Date.now() - since.current > SLOW_MS ? id : null);
    setTick((n) => n + 1);
  }, [id]);

  useEffect(() => {
    since.current = Date.now();
    failures.current = 0;
  }, [id]);

  useEffect(() => {
    if (!id || !working) return;
    const wait = Math.min(POLL_MS * 2 ** failures.current, MAX_WAIT_MS);
    const timer = setTimeout(check, wait);
    return () => clearTimeout(timer);
  }, [id, working, tick, check]);

  const start = useCallback(
    (next: Upload) => {
      setUpload(next);
      rememberUpload(storeId, next.id);
    },
    [storeId],
  );

  const reset = useCallback(() => {
    setUpload(null);
    rememberUpload(storeId, null);
  }, [storeId]);

  return { upload, setUpload, restoring, slow: working && slowId === id, checkNow: check, start, reset };
}
