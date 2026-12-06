"use server";

import { api } from "@/lib/api/client";
import { runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import type { StoreApplication } from "@/types/store";

type ApplicationResponse = { data: StoreApplication; message: string | null };

// Multipart, built by the wizard (see toApplicationFormData). Fails with
// 403 kyc_required / country_not_live, 409 application_open / store_exists
// and 422 per field; the API's message says what to do in each case
export async function applyForStore(
  formData: FormData,
): Promise<ActionResult<{ application: StoreApplication; message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<ApplicationResponse>(
      "/v1/stores/applications",
      formData,
      // Up to three 5 MB files
      { timeout: 60_000 },
    );
    return { application: res.data, message: res.message };
  });
}

// The document our team asked for (status needs_info): files[] (1–5) and an
// optional note. Back to under_review
export async function sendStoreApplicationDocuments(
  applicationId: number,
  formData: FormData,
): Promise<ActionResult<{ application: StoreApplication; message: string | null }>> {
  return runAction(async () => {
    // Action arguments come from the client: keep the path segment safe
    const id = Math.trunc(Number(applicationId));
    if (!Number.isFinite(id) || id <= 0) throw new Error("Invalid application");

    const res = await api.post<ApplicationResponse>(
      `/v1/stores/applications/${id}/documents`,
      formData,
      { timeout: 60_000 },
    );
    return { application: res.data, message: res.message };
  });
}
