"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, writeHeaders } from "@/lib/listing-mode";

const UPLOAD_TIMEOUT = 120_000;

// Multipart: target_type, target_id, reason, text, photos[] (up to 5).
// Refused with 422 already_reported (one open report per target) or
// own_target; 20 reports an hour
export async function sendReport(
  formData: FormData,
): Promise<ActionResult<{ message: string | null }>> {
  return runAction(async () => {
    toId(Number(formData.get("target_id")), "report target");
    const res = await api.post<{ message: string | null }>("/v1/reports", formData, {
      headers: await writeHeaders("personal"),
      timeout: UPLOAD_TIMEOUT,
    });
    return { message: res?.message ?? null };
  });
}
