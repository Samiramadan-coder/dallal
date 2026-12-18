"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useMetalPrices } from "@/providers/metal-prices";
import type {
  CalculatorOp,
  CalculatorRequest,
  CalculatorResult,
} from "@/types/calculator";

// Wait for the visitor to stop typing before asking the API
const DEBOUNCE = 400;
const MAX_CACHED = 100;

// Results by request, shared by every calculator on the page, so going back
// to a weight/karat already asked about costs nothing (the API allows 60
// calls a minute per visitor)
const cache = new Map<string, unknown>();

// The calculator API is public and allows any origin: the browser calls it
// directly, so the rate limit is per visitor, not shared through our server
async function postCalculator<O extends CalculatorOp>(
  op: O,
  body: string,
  locale: string,
  signal: AbortSignal,
): Promise<CalculatorResult[O]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not set");

  const res = await fetch(`${baseUrl}/v1/calculator/${op}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Accept-Language": locale,
    },
    body,
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { data: CalculatorResult[O] };
  return json.data;
}

// The API's result for `request` (null = nothing to calculate yet).
// `data` is only ever the result of the current request; while it loads or
// when it fails, callers show their own estimate
export function useCalculation<O extends CalculatorOp>(
  op: O,
  request: CalculatorRequest[O] | null,
) {
  const locale = useLocale();
  // New prices (polled every 5 minutes) make cached results stale
  const pricesAt = useMetalPrices()?.updated_at ?? "";
  const body = request ? JSON.stringify(request) : null;
  const key = body ? `${op}|${locale}|${pricesAt}|${body}` : null;

  const [result, setResult] = useState<{
    key: string;
    data: CalculatorResult[O] | null;
  } | null>(null);
  const cached = key
    ? (cache.get(key) as CalculatorResult[O] | undefined)
    : undefined;

  useEffect(() => {
    if (!key || !body || cache.has(key)) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      postCalculator(op, body, locale, controller.signal)
        .then((data) => {
          if (cache.size >= MAX_CACHED) {
            cache.delete(cache.keys().next().value!);
          }
          cache.set(key, data);
          setResult({ key, data });
        })
        .catch(() => {
          if (!controller.signal.aborted) setResult({ key, data: null });
        });
    }, DEBOUNCE);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [op, key, body, locale]);

  const settled = result?.key === key ? result : null;
  return {
    data: cached ?? settled?.data ?? null,
    loading: !!key && !cached && !settled,
    error: !cached && !!settled && settled.data === null,
  };
}
