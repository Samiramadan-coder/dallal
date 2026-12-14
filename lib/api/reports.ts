import "server-only";

import { unstable_rethrow } from "next/navigation";

import { readHeaders } from "@/lib/listing-mode";
import type { ReportList } from "@/types/report";

import { api } from "./client";

// The reports the signed-in user sent. Per user, never cached.
// null = couldn't be loaded, never shown as an empty list
export async function getMyReports({
  status,
  page,
}: {
  status?: string;
  page?: number;
}): Promise<ReportList | null> {
  try {
    const res = await api.get<{ data: ReportList }>("/v1/my/reports", {
      headers: await readHeaders("personal"),
      query: { status, page },
    });
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[reports] failed to load the reports", error);
    return null;
  }
}
