"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";
import type { SellReviewInput } from "@/types/sell-request";

// A deal's last steps, as the user. Failures carry the API's code:
// deal_step, deal_not_completed, already_reviewed, self_review

type Result = ActionResult<{ message: string | null }>;
type Response = { data: unknown; message: string | null };

const AXES = ["accuracy", "response", "fair_price"] as const;
const MAX_TEXT = 1000;

// The seller got the money: the deal is completed
export async function confirmDeal(dealId: number): Promise<Result> {
  return runAction(async () => {
    const res = await api.post<Response>(
      `/v1/deals/${toId(dealId, "deal")}/confirm`,
      {},
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null };
  });
}

// Once per completed deal
export async function reviewDeal(dealId: number, input: SellReviewInput): Promise<Result> {
  return runAction(async () => {
    // Action arguments come from the client
    const axes = Object.fromEntries(
      AXES.map((key) => {
        const value = input?.[key];
        if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error(`Invalid ${key}`);
        return [key, value];
      }),
    );
    const text = String(input?.text ?? "").trim().slice(0, MAX_TEXT);

    const res = await api.post<Response>(
      `/v1/deals/${toId(dealId, "deal")}/review`,
      { ...axes, ...(text && { text }) },
      { headers: await writeHeaders("personal") },
    );
    return { message: res.message ?? null };
  });
}
