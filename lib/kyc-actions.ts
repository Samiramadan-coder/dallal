"use server";

import { api } from "@/lib/api/client";
import { runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import type { KycSession } from "@/types/kyc";

// Starts a verification with the provider. Uses up one attempt every time
// (even with a session still open), so only call it on the user's tap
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
