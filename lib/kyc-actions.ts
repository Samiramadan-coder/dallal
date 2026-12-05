"use server";

import { api } from "@/lib/api/client";
import { runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import type { KycDemoOutcome, KycSession, KycStatus } from "@/types/kyc";

// Starts a verification with the provider. Uses up one attempt every time
// (even with a session still open), so only call it on the user's tap.
// Fails with 409 (under review / info requested), 429 (no attempts left,
// see retry_at), 503 (provider down: no attempt used)
export async function startKycSession(values: {
  country: string;
  id_type: string;
}): Promise<ActionResult<KycSession>> {
  return runAction(async () => {
    const res = await api.post<{ data: KycSession }>(
      "/v1/kyc/sessions",
      values,
    );

    return res.data;
  });
}

// The document our team asked for (status needs_info). JPEG, PNG or PDF up
// to 5 MB under "file". Back to manual_review; answers the new status
export async function uploadKycDocument(
  formData: FormData,
): Promise<ActionResult<{ status: KycStatus; message: string | null }>> {
  return runAction(async () => {
    const res = await api.post<{ data: KycStatus; message: string | null }>(
      "/v1/kyc/documents",
      formData,
    );

    return { status: res.data, message: res.message };
  });
}

// Demo only (KYC_DEMO, until the provider is chosen): finishes the open
// session the way the provider would. No sign-in on the API: the session
// id is the key. 404 when the demo is off
export async function finishKycDemo(values: {
  sessionId: string;
  outcome: KycDemoOutcome;
}): Promise<ActionResult<KycStatus>> {
  return runAction(async () => {
    const res = await api.post<{ data: KycStatus }>(
      `/v1/kyc/demo/${encodeURIComponent(values.sessionId)}`,
      { outcome: values.outcome },
      { auth: false },
    );

    return res.data;
  });
}
